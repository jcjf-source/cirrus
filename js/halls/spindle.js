// The Spindle: four walks that cross over the cloud, burning thread drawn across the stones from great spools, a gate-tower at the head of
// one flight of steps and an open shrine at the head of the other. Everything stands where the painting shows it (stages/06), in metres.
import { SIDES } from '../hall_mason.js';
import { T, TAU, box, cyl, rng } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { Kit, seeThrough } from '../props.js';
import { TILE, lit, paving, worn } from '../hall_floor.js';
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

// What stands between somebody who walks here and their camera opens. A tall thing opens over its whole height and down to its foot
const tall = (s) => { s.vertexShader = s.vertexShader.replace('smoothstep(.55,1.15,', 'smoothstep(.12,.5,'); s.fragmentShader = s.fragmentShader.replace('/vViewPosition.z)*vHp.z)', '/vViewPosition.z)*vHp.z*vec2(1.,.5))'); };
const opens = (m, high = false) => {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + (high ? ' tall' : ' open');
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); seeThrough(s); if (m.isMeshBasicMaterial) { s.vertexShader = 'varying vec3 vViewPosition;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvViewPosition=-mvPosition.xyz;'); s.fragmentShader = 'varying vec3 vViewPosition;\n' + s.fragmentShader; } if (high) tall(s); }; return m;
};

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
  o.view = { room: cross, pitch: 0.42, radius: 24, shot: { ...SHOT }, tone: { expo: 1.0 } };
}

const DRIP = { a: ['hallFlowIcicles', 1.74], b: ['hallFlowIcicles', 1.74], c: ['hallSoulRun', 2.8], d: ['hallSnuffDrip', 2.54], e: ['hallBailiffDrape', 2.15] };

/* ---------- the stage ---------- */
export function build(c) {
  const at = Object.assign(c.at, tilted()); const views = []; lean(c.w, at, views); tinted(c, at, views);
  const { R, put, solid, kit } = c, { block, slope, ext, pane, curl, bulk, hueless, face, cuts, side, only, walk, soft, rim, rough, shaft, pillar, mesh } = mason(c, at), candle = candles(c);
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
  const flight = (x, z, d, W, y0, y1, run, n) => { const yaw = atan2(...d), h = (y1 - y0) / n, t = run / n, m = max(1, round(W / 1.9)); for (let i = 0; i < n; i++) { let u = -W / 2; for (let j = 0; j < m; j++) { const w = j === m - 1 ? W / 2 - u : (W / m) * R(0.8, 1.2), s = (i + 0.5) * t + 0.05, q = u + w / 2; block(x + d[0] * s + d[1] * q, y0 + (h * (i + 1)) / 2, z + d[1] * s - d[0] * q, w - 0.02, h * (i + 1), t + 0.1, R(1.25, 1.45), yaw, 0.68); u += w; } } };
  // wax over an edge: the models that others made for it. y: the edge
  const hang = (kind, x, z, yaw, long, y) => { const a = c.w.wicks?.length ?? 0, L = ['halos', 'lamps', 'glints'].map((k) => [k, c.w[k].length]); { const k = long / DRIP[kind][1]; put(DRIP[kind][0], x, z, yaw, k, y, k * (k > 1.2 ? 0.62 : 0.8)); } if (c.w.wicks) c.w.wicks.length = a; for (const [k, n] of L) c.w[k].length = n; }; // without the flames their makers set in them
  const pool = (x, z, k = 1, y = 0) => { c.spill(x, z, k, y); };

  /* ---------- the floors ---------- */
  const place = c.w.night.place; c.w.night.place = function (kind, ...a) { return kind === 'hallSteps' ? undefined : place.call(this, kind, ...a); };
  c.ground(() => {}); c.w.night.place = place;
  flight(0.55, -17.85, [0, -1], 10.0, 0, UP, 6.35, 10); flight(20.9, -0.95, [1, 0], 7.6, 0, UP, 5.3, 10); flight(37, -1.25, [1, 0], 5.5, UP, DAIS, 1.3, 4);
  const seal = runes(c); seal(0, 0, 2.54); seal(0.17, -9.96, 1.7); seal(-0.6, 9.34, 1.75); seal(12.36, -0.82, 1.5); seal(0, 21.9, 1.9);
  seal(0.85, -28.6, 2.4, UP); seal(-2.3, -43.4, 2.7, UP); seal(32.6, -1.9, 2.3, UP);
  for (const [z, y] of [[14.95, 0.1], [15.5, 0.16]]) for (let i = 0; i < 6; i++) block(-4.2 + i * 1.66, y / 2, z, 1.63, y, 0.52, R(0.85, 1.1)); // the sill
  for (const [a, b] of [[[-4.6, 4.28], [4.7, 3.62]], [[-4.4, -4.9], [5.5, -5.0]], [[6.2, -4.2], [6.2, 2.7]], [[-4.6, 12.6], [4.6, 12.6]]]) { const L = far(a, b), n = round(L / 1.5); for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); block(x, 0.015, z, L / n - 0.03, 0.09, 0.36, R(0.85, 1.08), facing(a, b)); } }
  // floors that are only seen
  const deck = (y, ...Q) => c.deck(y - 0.012, ...Q);
  deck(UP, [-20.5, -36.4], [-5.2, -36.4], [-5.2, -23.4], [-20.5, -23.4]); deck(UP, [-8.6, -24], [-4.4, -24], [-4.4, -21.4], [-8.6, -21.4]); deck(UP, [5.4, -36.6], [19.8, -36.6], [19.8, -24.9], [5.4, -24.9]);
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
  fence([[6.6, -25.3], [10.8, -25.3], [15, -25.3], [19.1, -25.3]], UP); fence([[19.1, -36], [15, -36], [10.8, -36]], UP); fence([[5.2, -42.2], [6.9, -41.4], [8.4, -38.8], [8.6, -35.6]], UP); fence([[-11.2, -35.8], [-11.2, -44], [-9.7, -46.2], [-5.6, -50.6], [-0.8, -50.6], [3.6, -50.6]], UP);

  /* ---------- what carries it all ---------- */
  core(-6.6, 4.6, -2.6, 2.0, -0.4); core(-3.9, 4.6, -21, -14.1, -0.5); core(0.8, 4.6, -14.2, -6, -0.5); core(-5.3, 4.6, -14.2, -3, -0.5, -0.95); core(-5, 4.6, -6.3, -3, -0.5); core(-4.2, 4.2, 2, 5.4, -0.4, -34, 0.55); core(-4.2, 4.2, 5, 14.6, -0.4, -1.1); core(-4.2, 4.2, 13.2, 15.4, -0.4); core(-3.9, 8.4, 15.4, 27, -0.2); core(5, 25.6, -4.2, 1.7, -0.5); core(28, 37.4, -7, 5.6, UP - 0.4); core(33, 44, -11.4, -2, UP - 0.4); core(38, 58, -9.6, 7, DAIS - 0.3, UP - 1.4); core(-5.2, 8.4, -36, -23, UP - 0.4); core(-4, 7.6, -49, -35, UP - 0.4); core(-7.6, 7.6, -49, -24.6, UP - 0.4, 0.9); walk(() => core(-10.6, -7.6, -49, -24.6, UP - 0.4));
  
  { const X = -5.5, J = -13.5, inner = [[690, 972], [690, 930], [698, 900], [716, 874], [742, 864], [772, 872], [806, 900]], P = inner.map(([u, v]) => { const q = at.onX(u, v, X); return [q[2], q[1]]; }), hole = [[J, -34], [J, P[0][1] - 0.2], ...P, [-6.3, -4], [-6.3, -34]];
    hueless(() => { ext([[-23.4, -34.1], [-3.2, -34.1], [-3.2, -0.75], [-23.4, -0.75]], [hole], X + 1, 0, -PI / 2, 1, 0.9); ext([[-14.6, -34], [-6, -34], [-6, -0.8], [-14.6, -0.8]], [], X + 6.2, 0, -PI / 2, 0.1, 0.3); ext([[X + 0.02, -34], [2, -34], [2, -1], [X + 0.02, -1]], [], 0, J - 0.52, 0, 0.5, 0.72); });
    soft(() => { const top = P.slice(1), out = [...top].reverse().map(([z, y]) => [z, y + 0.4]); ext([...top, ...out], [], X + 6, 0, -PI / 2, 5.6, 0.35); });
    cuts(inner, 17, 13, (V, t) => side(X - 0.14, V, [], 0.3, 0.95 * t)); cuts(inner.map(([u, v]) => [u - 13, v - 14]), 7, 13, (V, t) => side(X - 0.24, V, [], 0.3, 1.1 * t));
    for (const [y, h, d, t] of [[-5.45, 0.22, 0.34, 1.05], [-5.68, 0.24, 0.2, 0.85], [-5.92, 0.2, 0.28, 0.95]]) { block(X + 0.3 - d / 2, y, (-23.4 + J) / 2, 0.6 + d, h, J + 23.4 + d, t, 0, 0.8); block((X + 2) / 2, y, J - 0.3 + d / 2, 2 - X, h, 0.6 + d, t, 0, 0.8); }
    for (const [y, h, d, t] of [[-0.12, 0.24, 0.84, 0.9], [-0.3, 0.12, 0.6, 0.75], [-0.78, 0.14, 0.8, 0.85], [-0.9, 0.1, 0.56, 0.7]]) block(-5.2, y, -13.2, 0.4 + d * 0.5, h, 20.4, t, 0, 0.85); }
  // the sides of the steps
  ext([[-24.3, -34], [-12.4, -34], [-12.4, -0.35], [-18.3, -0.35], [-24.3, UP - 0.45]], [], -5.12, 0, -PI / 2, 0.35, 0.85); ext([[20.4, -34], [26.6, -34], [26.6, UP - 0.45], [21.1, -0.35], [20.4, -0.35]], [], 0, 2.95, 0, 0.9, 0.85);
  for (const [a, b, t] of [[[-7.75, -3.0], [-7.7, 2.4], 0.5], [[-7.72, 2.36], [-4.7, 3.36], 0.54]]) { const L = far(a, b); ext([[-0.1, -34], [L + 0.1, -34], [L + 0.1, -0.3], [-0.1, -0.3]], [], ...a, facing(a, b), 0.32, t); }
  // its west face has a niche in it, and two string courses go round it
  { const p = at.onX(925, 1428, -8.3), h = at.onX(925, 1200, -8.3)[1] - p[1]; ext([[-1.0, -0.2], [1.0, -0.2], [1.0, h - 0.9], [0.72, h - 0.3], [0, h + 0.1], [-0.72, h - 0.3], [-1.0, h - 0.9]], [arch(0, 0.56, 0, h - 1.3, 0.3)], -8.09, p[2], -PI / 2, 0.38, 0.95, p[1]); ext([[-0.7, 0], [0.7, 0], [0.7, h - 0.3], [-0.7, h - 0.3]], [], -8.09, p[2], -PI / 2, 0.08, 0.07, p[1]); }
  for (const [a, b] of [[[-7.98, -3.0], [-7.93, 2.52]], [[-7.93, 2.52], [-4.9, 3.56]]]) { const [x, z] = mix(a, b, 0.5), L = far(a, b); for (const [y, h, d, t] of [[-0.1, 0.2, 0.74, 1.1], [-0.24, 0.1, 0.56, 0.9], [-0.7, 0.12, 0.7, 1.05], [-0.8, 0.1, 0.52, 0.8], [-1.85, 0.15, 0.6, 1.0], [-1.98, 0.12, 0.44, 0.8]]) block(x, y, z, L + 0.1 + d * 0.5, h, d, t, facing(a, b), 0.85); }
  put('hallSpindleUnder', -4.62, 9.2, -PI / 2, 1.36, 0); wall([-5.05, 14.9], [-5.1, 26.5], 0, 1.3, 2);
  wall([5.4, 3.05], [13, 3.0], 0, 1.3, 2); put('hallSpindleUnder', 17.3, 2.65, 0, 1.0, 0); wall([21.5, 2.9], [26.4, 2.9], 0.1, 1.3, 2); wall([13, 2.7], [21.5, 2.7], -9.6, 1.3);
  wall([26.2, 2.8], [26.2, 4.7], UP, 1.2, 1); wall([26.2, 4.6], [28.7, 7.2], UP, 1.2, 1); wall([28.6, 7.2], [39, 7.2], UP, 1.2, 1);
  for (const [a, b] of [[[26.2, 2.6], [26.2, 4.6]], [[26.2, 4.6], [28.7, 7.2]], [[28.7, 7.2], [39.2, 7.2]]]) { const L = far(a, b), [x, z] = mix(a, b, 0.5); ext([[-L / 2 - 0.2, -34], [L / 2 + 0.2, -34], [L / 2 + 0.2, UP - 0.8], [-L / 2 - 0.2, UP - 0.8]], [], x, z, facing(a, b), 0.3, 0.8); }
  { const [x, y] = at.onZ(2186, 806, 7.5); soft(() => ext(arch(0, 1.15, 0, 3.4, 0.5), [arch(0, 0.85, 0.01, 3.4, 0.5)], x, 7.44, 0, 0.16, 0.85, y)); soft(() => ext(arch(0, 0.87, 0, 3.4, 0.5), [], x, 7.44, 0, 0.08, 0.1, y)); } wall([39, 7.2], [58, 7.2], DAIS, 1.2, 2); wall([32.8, -12.2], [26.4, -7], UP, 1.2, 2);
  // under the arcade beside the gate: one wide arch with the cloud behind it
  put('hallSpindleUnder', -11.65, -24.0, 0, 1.06, 1.66); block(-14, UP - 0.16, -24, 13, 0.3, 1.4, 1.15); wall([-24.5, -23.9], [-16.2, -23.9], 1.66, 1.2, 2); wall([-16.2, -24], [-15.1, -24], -8.9, 1.2, 2); kit.add(box(7, 0.3, 11), [0x1a1816, 0x2a2622], { p: [-12, 1.2, -30], tex: ['ashlar', 2] });
  wall([-8.2, -24], [-8.2, -21.9], UP, 1.1, 1); wall([-8.2, -21.9], [-5.2, -21.9], UP, 1.1, 1); core(-7.3, -5, -24, -22.8, UP - 0.5); wall([-8.4, -24], [-8.4, -21.7], -4.4, 1.2, 3); wall([-8.4, -21.7], [-5.2, -21.7], -4.4, 1.2, 3);
  wall([5.9, -25.3], [11, -25.3], UP, 1.1, 2); put('hallSpindleUnder', 15.3, -25.4, 0, 1.0, 1.6); block(12.9, UP - 0.16, -25.5, 13.8, 0.3, 1.2, 1); core(6.4, 10.6, -36, -26.3, UP - 0.4);

  carved(c, [[[-7.98, -3.1], [-7.93, 2.52], -0.47, 0.36], [[-7.93, 2.52], [-4.9, 3.56], -0.47, 0.36], [[-5.2, -23], [-5.2, -3.2], -0.54, 0.36, 0.33], [[-5.05, 3.4], [-5.05, 15], -0.71, 0.56, 0.31], [[5.4, 3], [26, 2.95], -0.5, 0.4, 0.62], [[-16.2, -24], [-8, -24], 1.12, 0.46, 0.6], [[-24.4, -23.9], [-16.2, -23.9], 1.12, 0.46, 0.62], [[-8.1, -21.9], [-5.2, -21.9], 1.42, 0.4, 0.6],
    [[26.2, 2.8], [26.2, 4.6], UP - 0.5, 0.42, 0.62], [[26.2, 4.6], [28.7, 7.2], UP - 0.5, 0.42, 0.62], [[28.7, 7.2], [37.3, 7.2], UP - 0.5, 0.42, 0.62], [[-23.4, -24.75], [-8.2, -24.75], UP + 7.29, 0.46, 0.66], [[7.8, -27], [16, -27], UP + 7.73, 0.48, 0.7], [[37.24, -10.0], [37.24, -5.3], 3.15, 0.62, 0.02], [[37.24, 2.2], [37.24, 7.3], 3.15, 0.62, 0.02], [[6, -25.4], [19.4, -25.4], 1.42, 0.4, 0.6], [[3.6, 16.15], [3.6, 20.25], 0.6, 0.46, 0.02]]);

  /* ---------- the gate ---------- */
  c.base = UP; for (const [z, yaw] of [[-26.65, 0], [-29.7, PI]]) { put('hallSpindleGate', -0.25, z, yaw, 1, 0); for (const s of SIDES) for (const q of [-1.7, 0, 1.7]) solid(-0.25 + s * 5.85, z + q, 2.1); } c.base = 0;
  core(-6.4, 5.8, -29.0, -27.3, 22.6, 17.2, 0.8);
  c.corona(-0.3, -26.1, 11.6, 0.94, 5.6); c.slack([-2.4, 16.6, -26.1], [-2.4, 12.4, -26.1], 0, 0.1);
  { const k = [[-2.4, 12.4], [-2.3, 12.1], [-2.12, 11.95], [-1.95, 12.08], [-1.97, 12.3]]; for (let i = 1; i < k.length; i++) c.iron.add(cyl(0.05, 0.05, far(k[i - 1], k[i]) + 0.05, 6), [0x3a2c22, 0x5a4838], { p: [(k[i][0] + k[i - 1][0]) / 2, (k[i][1] + k[i - 1][1]) / 2, -26.1], r: [0, 0, atan2(k[i][1] - k[i - 1][1], k[i][0] - k[i - 1][0]) - PI / 2] }); }
  // its arcades
  for (const x of [-9.3, -13.33, -17.36, -21.39]) put('hallSpindleArcade', x, -24.75, 0, 1, UP, 1.06);
  put('hallSpindleArcade', 9.9, -27, 0, 1.06, UP); put('hallSpindleArcade', 13.95, -27, 0, 1.06, UP); for (const [x, y, w, h] of [[16.2, 9.35, 0.9, 0.6], [16.95, 9.2, 0.6, 0.5], [16.3, 8.75, 1.0, 0.6], [17.1, 8.65, 0.75, 0.6], [17.6, 8.2, 0.5, 0.5], [16.4, 8.15, 1.1, 0.6], [17.2, 8.05, 0.7, 0.6], [16.5, 7.6, 1.0, 0.6], [17.2, 7.5, 0.7, 0.55], [16.9, 7.05, 0.8, 0.5], [17.4, 6.95, 0.4, 0.4]]) rough(x, y, -27, w, h, 1.2 + R(-0.2, 0.2), R(0.75, 0.95), R(-0.04, 0.04));
  // where the walk behind it has broken off, with what is left of its timbers
  { for (const [u, v, w, h] of [[1190, 474, 26, 16], [1214, 480, 24, 14], [1194, 490, 30, 16], [1220, 494, 18, 15], [1188, 507, 26, 17], [1214, 510, 28, 17], [1194, 525, 28, 17], [1216, 527, 16, 15], [1186, 541, 22, 16], [1208, 543, 22, 15]]) { const p = at.onZ(u, v, -25.3), k = at.metre(p[0], p[2], p[1]); rough(p[0], p[1], p[2], w * k * 1.35, h * k * 1.05, 1.3, R(0.6, 0.85), R(-0.05, 0.05)); } }
  for (const [a, b] of [[8, 12], [12, 16]]) put('hallSpindleArcade', (a + b) / 2, -34.6, 0, 1.05, UP);
  // the scroll that leans against the tower on either side
  { const coil = (u, v, r0, r1, a0, turns, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + turns * TAU * t, r = r0 + (r1 - r0) * t; return [u + cos(a) * r, v + sin(a) * r]; }), tint = [0.74, 0.8, 0.9];
    for (const [Z, L, web] of [[35, [...coil(304, 157, 2, 13, 0, 1.6), [312, 184], [306, 208], [294, 230], [274, 250], [250, 264], [228, 271]], [[292, 150], [310, 146], [321, 158], [313, 172], [309, 190], [302, 214], [288, 238], [264, 258], [226, 272], [226, 281], [350, 281], [347, 215], [326, 140]]], [35, coil(312, 257, 2, 15, 0.4, 1.5), null], [49, [...coil(893, 168, 1.5, 8, PI, -1.45), [901, 188], [908, 206], [920, 222], [934, 232], [947, 238]], [[884, 158], [894, 176], [904, 200], [922, 222], [946, 236], [946, 262], [884, 262]]]]) soft(() => { if (web) pane(Z + 0.3, web, [], 0.3, 0.42, tint); rim(Z, L, Z > 40 ? 3.5 : 5, 0.45, 0.72, tint); rim(Z - 0.05, L, 1.6, 0.3, 1.0, tint); }); }
  // the broken wall behind it, with a door that has been walled up
  { const a = [3.6, -49.4], b = [5.6, -42], y = UP; ext([[0, 0], [7.6, 0], [7.6, 2.6], [7.0, 2.7], [6.9, 4.4], [6.0, 4.6], [5.9, 6.2], [5.0, 6.4], [4.9, 7.6], [3.7, 7.9], [3.6, 9.0], [1.6, 9.4], [0, 10.4]], [arch(2.6, 1.5, 0, 4.2, 0.6)], ...((p) => [p[0], p[1]])(a), facing(a, b), 1.2, 0.95, y); soft(() => ext(arch(2.6, 1.95, 0, 4.2, 0.6), [arch(2.6, 1.5, 0.01, 4.2, 0.6)], a[0], a[1], facing(a, b), 1.45, 1.3, y)); ext([[1, 0], [4.3, 0], [4.3, 6.8], [1, 6.8]], [], a[0] + 0.3, a[1], facing(a, b), 0.4, 0.55, y); for (const t of [0.05, 0.3, 0.55, 0.8, 0.98]) solid(...mix(a, b, t), 0.9); }

  /* ---------- the shrine ---------- */
  c.base = DAIS; put('hallSpindleShrine', 39.3, -1.25, -PI / 2, 1); put('hallSpindleShrine', 56, -2.4, -PI / 2, 1);
  for (const x of [39.3, 56.4]) for (const s of SIDES) { for (const q of [4.6, 6.2, 7.8]) solid(x, -1.25 + s * q, 1.5); if (x < 50) put('hallSoulSaint', x - 1.75, -1.25 + s * 6.12, -PI / 2, 0.92, 1.12); }
  c.base = 0; void pillar;
  only(() => { { const W = [1.2, 0.88, 0.58]; rim(74.6, [[2108, 345], [2107, 285], [2118, 252], [2146, 228], [2170, 250], [2178, 285], [2178, 345]], -9, 0.5, 1.1, W); rim(74.4, [[2094, 300], [2098, 262], [2148, 196], [2190, 262]], -7, 0.5, 1.0, W); pane(74.2, [[2076, 334], [2200, 334], [2200, 344], [2076, 344]], [], 0.8, 1.2, W); } });
  bulk(47.9, DAIS + 15.3, -1.25, 14.6, 0.9, 10.9, 0.9); vault(c, 40.6, 55.2, -6.6, 4.1, DAIS + 10.9, 3.6);
  // two pedestals of wax before it
  for (const [z0, z1] of [[-10.4, -4.9], [1.8, 7.7]]) { const z = (z0 + z1) / 2, L = z1 - z0; block(38.1, 3.0, z, 1.7, 2.1, L, 1, 0, 0.9, 14); const lift = z < 0 ? 0.4 : 0; block(38.1, 4.1, z, 1.7, 0.6, L, 1, 0, 0.9, 14); block(38.05, 4.08 + lift, z, 2.1, 0.24, L + 0.3, 1.2); block(38.05, 2.1, z, 2.0, 0.3, L + 0.2, 1.1); for (let q = z0 + 0.6; q < z1; q += 1) solid(38, q, 1.05); }
  // the altar, and what stands on it under its cloth of wax
  put('hallAltar', 43.8, -2.4, -PI / 2, 0.88, DAIS); for (const q of [-0.9, 0, 0.9]) solid(43.8, -2.4 + q, 0.9); { const L = [[0.62, 0], [0.5, 0.25], [0.36, 0.7], [0.28, 1.1], [0.3, 1.3], [0.16, 1.45], [0.17, 1.62], [0.1, 1.75], [0, 1.78]].map(([x, y]) => new T.Vector2(x, y)), g = new T.LatheGeometry(L, 18), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = atan2(P.getX(i), P.getZ(i)), k = 1 + 0.17 * sin(a * 7 + P.getY(i) * 2) * clamp(1.2 - P.getY(i)); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); (c.lit ??= new Kit()).add(g, [0x6a5236, 0xccac82], { p: [43.8, DAIS + 1.42, -2.4] }); }
  // the niche at the far end, and the masonry it stands in
  only(() => { pane(76, [[2070, 445], [2072, 208], [2084, 206], [2097, 196], [2103, 180], [2110, 143], [2117, 180], [2124, 172], [2142, 118], [2168, 70], [2260, 60], [2260, 445]], [[[2119, 345], [2118, 290], [2126, 262], [2146, 244], [2160, 256], [2166, 290], [2166, 345]]], 1.4, 0.55, [1.15, 0.86, 0.6]); pane(75, [[2074, 445], [2074, 346], [2070, 346], [2070, 338], [2200, 338], [2200, 445]], [], 1.6, 0.6, [1.15, 0.86, 0.6]); });
  // what somebody finds who walks round the altar: the same wall, square to the floor
  walk(() => { const V = (y0, y1, w) => [[-w, y0], [w, y0], [w, y1], [-w, y1]]; soft(() => { ext(V(0, 1.5, 3.9), [], 54.9, -2, -PI / 2, 0.7, 1.1, DAIS); ext(V(0, 0.22, 4.1), [], 54.9, -2, -PI / 2, 0.95, 1.3, DAIS + 1.5); ext(arch(0, 1.75, 1.9, 5.2, 0.5), [arch(0, 1.4, 1.91, 5.2, 0.5)], 55.2, -2, -PI / 2, 0.7, 1.4, DAIS); for (const q of SIDES) { ext([[q * 2.1 - 0.2, 1.7], [q * 2.1 + 0.2, 1.7], [q * 2.1 + 0.2, 7.4], [q * 2.1, 8.6], [q * 2.1 - 0.2, 7.4]], [], 55.2, -2, -PI / 2, 0.6, 1.25, DAIS); ext([[q * 3.5 - 0.24, 1.7], [q * 3.5 + 0.24, 1.7], [q * 3.5 + 0.24, 6], [q * 3.5, 7.1], [q * 3.5 - 0.24, 6]], [], 55.2, -2, -PI / 2, 0.6, 1.2, DAIS); } }); ext([[-3.9, 0], [3.9, 0], [3.9, 6], [2.2, 7.4], [0, 11.2], [-2.2, 7.4], [-3.9, 6]], [arch(0, 1.4, 2, 5.2, 0.5)], 55.7, -2, -PI / 2, 0.6, 1.0, DAIS); ext(V(1.6, 8, 1.6), [], 56, -2, -PI / 2, 0.1, 0.6, DAIS); });
  { put('hallSoulSaint', 55, -2, -PI / 2, 0.86, DAIS + 1.9);
    // the gilded hollow, and the one who stands in it
    card(c, views, [[2108, 234], [2178, 234], [2178, 352], [2108, 352]].map(([u, v]) => at.far(u, v, 77.2)), (k, S, Q) => { const px = (u, v) => [((u - 2108) / 70) * S, ((v - 234) / 118) * S]; let g = k.createRadialGradient(...px(2146, 296), 0, ...px(2146, 296), S * 0.62); g.addColorStop(0, '#94703e'); g.addColorStop(0.45, '#634423'); g.addColorStop(1, '#33200f'); k.fillStyle = g; k.fillRect(0, 0, S, S); k.lineWidth = S * 0.02; k.strokeStyle = 'rgba(40,24,12,.6)'; for (const d of [0, 7]) { k.beginPath(); for (const q of [[2121 + d, 352], [2120 + d, 292], [2128 + d * 0.7, 266 + d * 0.6], [2146, 248 + d], [2160 - d * 0.7, 266 + d * 0.6], [2166 - d, 292], [2166 - d, 352]]) k.lineTo(...px(...q)); k.stroke(); }
      k.filter = 'blur(3px)'; k.fillStyle = '#b0905f'; k.beginPath(); for (const q of [[2137, 346], [2138, 312], [2140, 296], [2143, 290], [2142, 280], [2146, 274], [2150, 280], [2149, 290], [2153, 296], [2155, 312], [2156, 346]]) k.lineTo(...px(...q)); k.closePath(); k.fill(); k.strokeStyle = 'rgba(90,58,28,.6)'; k.lineWidth = S * 0.018; for (const u of [2142, 2147, 2151]) { k.beginPath(); k.moveTo(...px(u, 300)); k.lineTo(...px(u + Q(-2, 2), 344)); k.stroke(); } k.filter = 'none'; }, 6.7);
    const H = at.far(2146, 280, 71); c.w.halos.push([...H, 15, 0x8a5420], [...at.far(2146, 300, 73), 6, 0xd88a3a], [...at.far(2060, 330, 62), 12, 0x5a3818]); }

  /* ---------- the bare arches north and south of it ---------- */
  const cr = (...P) => crop(1290, 0, 2.182, ...P), box4 = (x0, y0, x1, y1) => cr([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
  { const a1 = [[905, 960], [905, 700], [912, 640], [930, 588], [958, 548], [982, 578], [994, 625], [992, 960]], a2 = [[1072, 960], [1078, 625], [1088, 565], [1106, 520], [1135, 487], [1158, 530], [1172, 600], [1168, 960]];
    (() => pane(61.5, cr([797, 548], [1230, 332], [1230, 960], ...[...a2].reverse(), ...[...a1].reverse(), [830, 960], [830, 700], [822, 655], [806, 625], [797, 600]), [], 0.95, 0.5, [0.8, 0.88, 0.98]))(); rim(60.7, cr(...a1.slice(1, 7)), -6, 0.35, 0.9); rim(60.7, cr(...a2.slice(1, 7)), -6, 0.35, 0.9);
    pane(60.4, cr([793, 536], [1230, 318], [1230, 340], [793, 558]), [], 0.6, 0.75); for (const [a, b, y] of [[822, 922, 700], [982, 1090, 622]]) { pane(60.4, box4(a, y - 6, b, y + 8), [], 0.4, 0.8); pane(60.5, box4(a + 6, y + 8, b - 6, y + 16), [], 0.3, 1.1); }
    pane(60.6, box4(796, 852, 920, 870), [], 0.9, 0.8); pane(60.9, box4(806, 870, 912, 1500), [], 1.2, 1); pane(61.4, box4(980, 940, 1075, 1500), [], 0.9, 1); pane(61.4, box4(1168, 940, 1230, 1500), [], 0.9, 1); }
  { const a = [[552, 990], [556, 900], [570, 812], [598, 762], [632, 725], [654, 760], [662, 805], [656, 1010]]; (() => pane(70, cr([500, 690], [690, 612], [716, 632], [735, 640], [742, 662], [766, 668], [758, 720], [750, 800], [730, 1010], ...[...a].reverse(), [500, 990]), [], 1.1, 0.42, [0.78, 0.88, 1.0]))(); rim(69, cr(...a.slice(1, 7)), -6, 0.35, 0.85); pane(68.8, cr([500, 680], [694, 598], [704, 618], [500, 702]), [], 0.7, 0.75); pane(68.9, box4(650, 798, 752, 818), [], 0.5, 0.75); pane(69.2, box4(655, 1000, 732, 1500), [], 1, 0.9); pane(69.6, box4(470, 985, 556, 1500), [], 1, 0.8); }
  only(() => {
    const B = [0.52, 0.62, 0.78], A = [[2374, 446], [2406, 240], [2410, 222], [2420, 207], [2433, 198], [2445, 196], [2456, 201], [2465, 214], [2469, 238], [2428, 446]], C = [[2471, 446], [2512, 240], [2516, 220], [2526, 205], [2540, 197], [2552, 195], [2566, 200], [2578, 212], [2584, 238], [2560, 446]];
    for (const u of [2330, 2346]) shaft(42.6, u, 172, 440, 8.5);
    face(43.4, [[2350, 152], [2660, 136], [2660, 450], [2350, 450]], [A, C], 1.0, 0.72, B); for (const P of [A, C]) cuts(P.slice(1, 9), 9, 9, (V, t) => face(43.2, V, [], 0.3, 1.1 * t, B)); for (const [a, b] of [[2462, 2519], [2392, 2411]]) for (const [v0, v1, e, t] of [[234, 241, 0, 1.2], [241, 248, 4, 0.95]]) face(43.05, [[a + e, v0], [b - e, v0], [b - e, v1], [a + e, v1]], [], 0.6, t, B);
    face(42.9, [[2350, 141], [2660, 125], [2660, 134], [2350, 150]], [], 1.6, 1.25, B); face(43.1, [[2350, 150], [2660, 134], [2660, 142], [2350, 158]], [], 1.4, 0.9, B); for (const [u, w, h] of [[2412, 24, 5], [2450, 40, 7], [2500, 30, 4], [2540, 36, 8]]) face(43.2, [[u - w / 2, 141 - (u - 2350) * 0.052 - h], [u + w / 2, 141 - (u - 2350) * 0.052 - h], [u + w / 2, 143 - (u - 2350) * 0.052], [u - w / 2, 143 - (u - 2350) * 0.052]], [], 0.9, R(0.8, 1.1), B);
    face(43.0, [[2350, 420], [2394, 424], [2394, 446], [2350, 446]], [], 0.9, 1.1, B); face(42.95, [[2424, 434], [2476, 436], [2473, 450], [2420, 450]], [], 0.5, 1.05, B);
    // the way they stand on, over one wide arch, and what is left of a farther one in the mist
    const D = [[2322, 700], [2322, 640], [2325, 610], [2334, 586], [2354, 570], [2380, 562], [2406, 567], [2428, 586], [2440, 612], [2443, 640], [2443, 1500]]; face(39, [[2316, 457], [2660, 480], [2660, 1500], ...D.slice(1, 11).reverse(), [2319, 668], [2311, 690], [2306, 664], [2312, 640]], [], 0.5, 0.8, B); pane(43.4, [[2326, 440], [2660, 452], [2660, 461], [2326, 449]], [], 4.3, 0.9, B);
    soft(() => { rim(38.8, D.slice(1, 10), -17, 0.5, 1.0, B); rim(38.6, D.slice(1, 10), -7, 0.5, 1.25, B); }); face(38.6, [[2368, 533], [2394, 533], [2389, 568], [2374, 568]], [], 0.7, 1.15, B); for (const [a, b, d, t] of [[-2, 9, 0.6, 1.25], [9, 17, 0.35, 0.9]]) face(39 - d, [[2316, 457 + a], [2660, 480 + a], [2660, 480 + b], [2316, 457 + b]], [], 0.7, t, B);
    soft(() => { face(58, [[2389, 555], [2418, 555], [2412, 700], [2404, 760], [2384, 770], [2378, 700]], [], 2, 0.95, [0.6, 0.78, 1.05]); });
  });

  /* ---------- the spools, the thread and what it is made fast to ---------- */
  const works = new Kit(), drums = []; const spool = (x, z, yaw, k = 1) => { drums.push([x, 1.28 * k, z, k]); put('hallSpindleSpool', x, z, yaw, k, z < -36 ? UP : 0); for (const q of [-1.6, -0.55, 0.55, 1.6]) solid(x, z + q * k, 1.0); };
  spool(-4.65, -10.6, PI / 2, 0.86); spool(5.3, -11.8, PI / 2, 0.88); spool(-4.95, 9.5, PI / 2, 0.88); spool(4.85, 9.15, PI / 2, 0.88);
  const cleat = (x, z, yaw) => { const I = [0x40362e, 0x8c7a68], add = (g, p, r) => works.add(g, I, { p: [x + p[0], p[1], z + p[2]], r }); add(box(0.86, 0.09, 1.0), [0, 0.05, 0]); for (const s of SIDES) { add(new T.CylinderGeometry(0.15, 0.4, 0.72, 4, 1).rotateY(PI / 4).scale(0.16, 1, 1), [s * 0.17, 0.44, 0]); add(cyl(0.15, 0.15, 0.1, 12).rotateZ(PI / 2), [s * 0.17, 0.78, 0]); add(cyl(0.07, 0.07, 0.08, 8).rotateZ(PI / 2), [s * 0.25, 0.74, 0]); for (const t of SIDES) add(cyl(0.05, 0.05, 0.05, 6), [s * 0.34, 0.11, t * 0.4]); } add(cyl(0.2, 0.2, 0.14, 14).rotateZ(PI / 2), [0, 0.76, 0]); solid(x, z, 0.5); }; for (const [x, z] of [[-0.29, 4.73], [-0.35, 14.31], [0.02, -5.31], [0.3, -17.11]]) cleat(x, z, 0);
  // burns: [where along it, how far to either side, how hot]
  const fire = [], rope = (a, b, sag, burns = [], r = 0.055) => { const P = a.length ? [0, 0.25, 0.5, 0.75, 1].map((t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? sag * 4 * t * (1 - t) : 0))) : []; c.add(twine(P, r)); if (burns.length) fire.push(twine(P, r * 1.1, burns)); };
  rope([0.3, 0.66, -16.95], [0.02, 0.66, -5.5], 0.22, [[0.2, 0.08, 0.6], [0.45, 0.09, 1], [0.68, 0.07, 0.8], [0.85, 0.04, 0.5]]); rope([-0.3, 0.66, 4.9], [-0.35, 0.66, 14.1], 0.04, [[0.13, 0.05, 0.6], [0.2, 0.06, 1], [0.86, 0.09, 1.2], [0.52, 0.03, 0.5]]);
  rope([4.6, 1.95, -12.9], [-4.0, 1.75, -9.6], 0.35, [[0.45, 0.04, 0.5]], 0.045); rope([4.6, 1.9, -10.8], [-4.0, 1.75, -11.6], 0.35, [[0.4, 0.04, 0.5]], 0.045); rope(at.onX(1877, 857, 4.2), at.onX(1554, 1099, -4.3), 0.12, [[0.6, 0.06, 1], [0.5, 0.03, 0.5]]); rope(at.onX(1977, 888, 4.2), at.onX(1704, 1157, -4.3), 0.12, [[0.42, 0.06, 1.2], [0.3, 0.05, 0.7]]);
  rope([1.5, UP + 1.3, -48.2], [-1.7, UP + 2.4, -45.6], 0.2, [[0.5, 0.1, 1]]); rope([1.5, UP + 1.2, -47.7], [-1.5, UP + 2.4, -44.6], 0.25, [[0.3, 0.06, 0.7]]);
  rope([-5.72, 1.3, 10.35], [-5.9, -4.6, 10.35], 0); rope([-5.35, 1.1, -9.8], [-5.5, -1.6, -9.8], 0, [], 0.045);
  for (const [x, z, a, n] of [[-4.95, 10.4, -0.7, 2], [-4.95, 8.7, 0.6, 1], [4.85, 8.4, -0.9, 2], [5.3, -11.4, -0.8, 1]]) for (let i = 0; i < n; i++) fire.push(twine([0, 0.2, 0.4, 0.6, 0.8].map((t) => [x + sin(a - t) * 0.73, 1.13 + cos(a - t) * 0.73, z + i * 0.16]), 0.055, [[0.5, 0.45, 1]]));
  { const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false }); for (const o of fire) { o.material = m; o.castShadow = o.receiveShadow = false; c.w.g.add(o); } c.w.anim.push((t) => m.color.setScalar(0.85 + 0.12 * sin(t * 2.1) + 0.08 * sin(t * 5.3))); c.w.g.addEventListener('removed', () => m.dispose()); }

  for (const [a, b] of [[[1208, 470], [1216, 447]], [[1212, 462], [1238, 471]], [[1238, 471], [1262, 488]], [[1232, 478], [1250, 491]], [[1250, 491], [1259, 482]], [[1226, 500], [1240, 524]], [[1232, 516], [1262, 532]], [[1262, 532], [1279, 540]], [[1260, 531], [1271, 558]]]) { const p = at.onZ(...a, -25), e = at.onZ(...b, -24.7), d = new T.Vector3(e[0] - p[0], e[1] - p[1], e[2] - p[2]), l = d.length(), t = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); works.add(cyl(0.045, 0.085, l * 1.06, 6), [0x1a1410, 0x3a2e26], { p: p.map((v, i) => (v + e[i]) / 2), r: [t.x, t.y, t.z] }); }
  drums.push([2.2, 1.28 * 1.1, 25.4, 1.1]); spool(2.2, -48.4, PI / 2, 0.8); drums.at(-1)[1] += UP; spool(-18.6, -32.2, PI / 2, 0.8); drums.at(-1)[1] += UP; reels(c, drums, works);

  /* ---------- the brackets and their chains ---------- */
  const crane = (x, y, z, yaw, k) => { put('hallSpindleCrane', x, z, yaw, k, y); return [x + cos(yaw) * 3.1 * k, y - 0.9 * k, z - sin(yaw) * 3.1 * k]; }, drop = (p, y, r = 0.09) => c.slack(p, [p[0], y, p[2]], 0, r);
  const A = crane(-16.2, 4.0, 2.4, 0.05, 0.56), B = crane(-8.25, 0.35, 0.2, -2.97, 0.58), C = crane(4.0, 5.6, 15, 1.25, 0.7), D = crane(20, 4.2, -5.9, 1.37, 0.86); bulk(20, -16.4, -6.0, 0.8, 35.4, 0.8, 0.8);
  put('lampChandelier', A[0], A[2], 0.3, 0.5, 2.0); c.slack(A, [A[0], 1.97, A[2]], 0, 0.06); c.slack(A, [-16.1, 2.6, 2.4], 0.5, 0.05); drop(B, -5.6, 0.075); c.slack(B, [-7.9, -1.6, -0.2], 1.1, 0.06); drop(C, at.height(C[0], C[2], 880), 0.09); c.slack(C, [4.75, 3.4, 15.2], 1.0, 0.08); for (const [p, y, r] of [[C, at.height(C[0], C[2], 880), 0.2], [D, 0.9, 0.24]]) c.iron.add(new T.TorusGeometry(r, r * 0.22, 6, 14, 4.4), [0x3a2c22, 0x6a5846], { p: [p[0], y - r * 0.55, p[2]], r: [0, -PI / 4, 2.4] }); drop(D, 0.9, 0.09); c.slack(D, [20.1, 1.6, -5.9], 0.8, 0.08);
  c.slack([A[0] + 0.7, 1.4, A[2] - 0.3], [-8.0, -1.2, 0.0], 2.7, 0.08); c.slack(at.far(0, 962, 16), at.far(350, 1000, 13.4), 0.3, 0.08); c.slack(at.far(365, 995, 13.4), [-5.6, -0.8, -13.5], 2.2, 0.05); c.slack([C[0], C[1] + 0.6, C[2]], [5.6, 7.6, 15.2], 0.3, 0.08);
  for (const [x, z] of [[-9.6, -27]]) c.slack([x, 0.6, z], [x, -7, z], 0, 0.1); c.corona(-13.75, -24.75, 6.6, 0.4, 1.4);
  glow(-15.6, 3.2, 3, 0.35); bulk(-16.7, -15.8, 2.5, 1.1, 36.2, 1.1, 0.8); bulk(-17.5, -15.6, -5.4, 1.3, 38, 1.3, 0.7);
  // broken masonry close by, at the left
  only(() => { for (const [u0, v0, u1, v1, Z, q] of [[-60, 980, 48, 1100, 9.6, 0.1], [-60, 1040, 92, 1165, 9.2, 0.05], [-60, 1160, 60, 1262, 9, 0], [50, 1150, 118, 1220, 9.1, 0.1], [-60, 1195, 140, 1340, 8.6, 0.08], [-60, 1330, 100, 1500, 8.4, 0], [60, 1290, 206, 1390, 8.5, 0.12], [70, 1380, 214, 1520, 8.2, 0], [205, 1332, 272, 1400, 8.8, 0.2], [200, 1380, 292, 1500, 8.4, 0.15]]) { const p = at.far((u0 + u1) / 2, (v0 + v1) / 2, Z), m = Z / at.f; rough(p[0], p[1], p[2], (u1 - u0) * m * 0.97, (v1 - v0) * m * 1.02, 1.0, R(1.35, 1.8), -PI / 4 + q * 0.5, 0.35, 0.66); } });

  /* ---------- the south end ---------- */
  only(() => { hueless(() => { let v0 = 118; for (const [v1, a, t] of [[178, 2551, 0.62], [252, 2540, 0.5], [330, 2524, 0.6], [400, 2506, 0.48], [470, 2492, 0.58], [560, 2480, 0.5]]) { face(15.4, [[a + 45, v0 + 2], [2600, v0 + 2], [2602, v1 - 2], [a + 37, v1 - 2], [a + 36, (v0 + v1) / 2]], [], 0.8, t * 1.5); face(15.4, [[2603, v0 - 14], [2660, v0 - 14], [2660, v1 - 16], [2604, v1 - 16]], [], 0.8, t * 1.6); v0 = v1; } }); });
  put('hallSpindlePier', 5.5, 15.95, -PI / 4, 1); for (const [x, z] of [[4.9, 15.4], [5.6, 16.0], [6.6, 17.2]]) solid(x, z, 0.95); wall([6.3, 17.2], [6.3, 26.5], 7.4, 1); ext([[0, 0], [9.4, 0], [9.4, 0.7], [8.3, 0.8], [8.1, 1.5], [6.9, 1.6], [6.7, 0.9], [5.6, 1.0], [5.4, 2.0], [4.1, 2.2], [3.9, 3.0], [2.4, 3.2], [2.2, 2.5], [0, 2.4]], [arch(1.6, 0.55, 0.3, 1.1, 0.4), arch(4.6, 0.5, 0.2, 0.8, 0.4)], 7.7, 17.2, -PI / 2, 1.4, 1.1, 7.4); { const p = at.far(2443, 915, 15.9); c.iron.add(cyl(0.22, 0.09, 0.12, 12), [0x2a221c, 0x5a4a3c], { p: [p[0], p[1] - 0.04, p[2]] }); c.iron.add(cyl(0.05, 0.03, 0.34, 8), [0x2a221c, 0x5a4a3c], { p: [p[0] + 0.08, p[1] - 0.24, p[2] + 0.08] }); }
  { const x = 4.25, z = 18.2; block(x, 0.55, z, 1.3, 1.1, 4.2, 0.95, 0, 0.9, 3); block(x, 1.14, z, 1.6, 0.16, 4.5, 1.2); for (const q of [-1.7, -0.6, 0.6, 1.7]) solid(x, z + q, 0.85); put('hallFlowRailB', x - 0.56, z - 1.0, -PI / 2, 0.8, 1.22); put('hallFlowRailA', x - 0.56, z + 0.9, -PI / 2, 0.56, 1.22); for (const [u, v0, v1] of [[2460, 1056, 1086], [2475, 1078, 1103], [2492, 1050, 1087], [2503, 1078, 1099], [2545, 1094, 1118], [2532, 1080, 1100]]) { const [a, b] = at.floor(u, v1, 1.22); candle(a, b, 1.22, max(0.16, at.height(a, b, v0) - 1.3), 0.085); } }
  for (const z of [19.2, 21.8, 24.4]) { ext([[-1.1, 0], [1.1, 0], [1.1, 4.8], [0, 6.2], [-1.1, 4.8]], [arch(0, 0.72, 0.5, 3.6, 0.5)], 5.95, z, -PI / 2, 0.3, 1.2, 0); ext([[-0.8, 0.3], [0.8, 0.3], [0.8, 5], [-0.8, 5]], [], 6.0, z, -PI / 2, 0.06, 0.4, 0); put('hallSoulSaint', 5.3, z, -PI / 2, 0.72, 0.5); solid(5.3, z, 0.6); }
  for (const [z, h] of [[18.2, 0.5], [18.7, 0.8], [19.1, 0.4], [21.6, 0.9], [22, 0.5], [24.8, 0.6], [25.2, 1.0], [25.6, 0.4]]) candle(7.75, z, 0.02, h, 0.1); for (const z of [18.7, 21.8, 25.2]) glow(8.6, 1.6, z, 1.5);
  walk(() => { for (const z of [18.7, 21.8, 24.9]) ext(arch(0, 1.35, 0, 4.4, 0.5), [arch(0, 1.0, 0.01, 4.4, 0.5)], 7.0, z, PI / 2, 0.3, 1.7, 0.02); });
  for (const [x, z] of [[-17.6, -35.2], [-16.6, -35.5], [17.8, -34.8], [16.9, -35.3]]) { put('hallBarrel', x, z, R(TAU), 1, UP); solid(x, z, 0.6); } put('hallRack', 12.2, -35.2, 0, 1.1, UP); solid(12.2, -35.2, 1.1);
  put('hallRack', -3.4, 26.4, PI - 0.5, 1.1); solid(-3.4, 26.4, 1.1); put('hallSpindleSpool', 2.2, 25.4, PI / 2, 1.1); { const [x, y, z] = crane(-4.7, 5.6, 23.6, 0.12, 1.15); c.slack([x, y, z], [x, 1.5, z], 0, 0.1); put('hallHeapBig', x, z, 0, 0.8); put('lampChandelier', x, z, 0.4, 0.75, 2.9); solid(-4.7, 23.6, 0.6); block(-4.9, 1.6, 23.6, 0.9, 3.2, 0.9, 1.1); bulk(-5.1, 2.6, 23.6, 0.9, 5.2, 1.3, 1); } solid(1.3, 25.4, 1.3); solid(3.1, 25.4, 1.3); put('hallBarrel', -4.4, 20.2, 0, 1); solid(-4.4, 20.2, 0.6); c.crowd(-4.2, 22.6, 3, 0.8);

  /* ---------- iron ---------- */
  for (const [x, z, y, h, turn] of [[4.56, -4.99 + 0.7, 0, 3.0, 0], [3.28, 13.71, 0, 2.73, 0.5], [-3.05, -25.4, UP, 3.6, 0.2], [4.35, -34.6, UP, 3.6, 0.1], [36.2, 0.97, UP, 3.2, 0.4], [50, 4.4, DAIS, 3.2, 0], [50, -6.9, DAIS, 3.2, 0.4]]) { put('lampCandelabra', x, z, turn, h / 2.95, y); solid(x, z, 0.4); }

  painted_wax(c, { at, views, candle, hang, pool, glow });
  rooms(c, { block, candle, hang, pool, glow, wall, rail });

  /* ---------- far off ---------- */
  // the tower of candles, and the arch that leans on it
  const tips = [[2370, 402], [2378, 410], [2390, 434], [2398, 431], [2407, 437], [2418, 433], [2505, 129]].map(([u, v]) => [at.far(u, v, v < 200 ? 43 : 42.4), 0.15]); only(() => { for (const [u, a, b] of [[2370, 406, 421], [2378, 413, 423], [2390, 438, 449], [2398, 435, 449], [2407, 441, 450], [2418, 437, 450], [2505, 132, 142]]) face(a < 200 ? 43 : 42.4, [[u - 3, a], [u + 3, a], [u + 3.4, b], [u - 3.4, b]], [], 0.3, 4.2, [1.5, 1.05, 0.66]); });
  { const Z = 78, foot = at.far(1484, 452, Z), top = at.far(1486, 53, Z), k = (top[1] - foot[1]) / 42, X = Math.SQRT1_2, on = (x, y, d = 0) => [foot[0] + (x - d) * k * X, foot[1] + y * k, foot[2] + (x + d) * k * X]; put('hallSpindleTower', foot[0], foot[2], -PI / 4, k, foot[1]);
    for (const [x, y, w, h] of [[0, 4, 9.6, 7.4], [0, 17, 7.6, 8], [-14.9, 1.6, 3, 5]]) { const p = on(x, y); (c.lit ??= new Kit()).add(cyl(w / 2 * k, w / 2 * k, h * k, 8), [0x2e1c0e, 0x120d0b], { p }); }
    for (const [x, y] of cr([352, 512], [362, 516], [392, 518], [415, 520], [443, 520], [465, 518], [492, 518], [520, 512], [320, 702], [334, 700], [428, 704], [442, 704], [456, 704], [374, 782], [398, 784], [437, 790], [326, 970], [343, 974], [367, 974], [270, 958], [548, 660], [556, 655], [598, 636])) tips.push([at.far(x, y + (y < 900 ? 17 : 4), Z - 6 * k), 0.2]);
    card(c, views, [[1420, 60], [1580, 60], [1580, 480], [1420, 480]].map(([u, v]) => at.far(u, v, Z - 6.4 * k)), (k, S) => { k.globalCompositeOperation = 'lighter'; for (const [u, v, w, h, a] of [[1464, 304, 7, 26, 0.75], [1493, 312, 9, 24, 0.7], [1520, 304, 6, 28, 0.6], [1454, 436, 15, 24, 0.75], [1494, 440, 13, 20, 0.35], [1473, 226, 5, 18, 0.5], [1494, 226, 5, 18, 0.5], [1512, 226, 5, 18, 0.5], [1492, 160, 4, 9, 0.5]]) { const X = ((u - 1420) / 160) * S, Y = ((v - 60) / 420) * S, W = (w / 160) * S, H = (h / 420) * S; k.save(); k.translate(X, Y); k.scale(W, H); const g = k.createRadialGradient(0, 0.3, 0, 0, 0, 1); g.addColorStop(0, `rgba(196,136,78,${a * 0.5})`); g.addColorStop(0.55, `rgba(140,86,44,${a * 0.4})`); g.addColorStop(1, 'rgba(90,40,14,0)'); k.fillStyle = g; k.fillRect(-1, -1, 2, 2); k.restore(); } }, 6.75);
    for (const [u, v, h] of [[1422, 456, 46], [1440, 458, 92], [1462, 460, 66], [1500, 466, 74], [1524, 466, 40]]) { const p = at.far(u, v, Z - 8.3 * k); hang('b', p[0], p[2], -PI / 4, h * Z / at.f, p[1]); } }
  { const Z = 150, f = at.far(1192, 420, Z), t = at.far(1188, 200, Z); put('hallKeep', f[0], f[2], 0.3, (t[1] - f[1]) / 42, f[1]); }
  { const p = at.far(228, 900, 46), b = (q, k, s) => boulder(c, ...q, k, s); b(p, 1.35, 3); b(at.far(168, 842, 44), 0.25, 1); b(at.far(290, 918, 44), 0.22, 2); b(at.far(268, 1125, 40), 0.3, 4); }
  // broken arches along the edge of the sky, seen through the arcade on the right
  card(c, views, [[2350, 270], [2610, 270], [2610, 460], [2350, 460]].map(([u, v]) => at.far(u, v, 120)), (k, S, Q) => { const px = (u, v) => [((u - 2350) / 260) * S, ((v - 270) / 190) * S], fill = (P, col) => { k.fillStyle = col; k.beginPath(); for (const q of P) k.lineTo(...px(...q)); k.closePath(); k.fill(); }; k.filter = 'blur(2px)'; const g = k.createLinearGradient(0, px(0, 285)[1], 0, S); g.addColorStop(0, 'rgba(52,60,72,.8)'); g.addColorStop(0.55, 'rgba(58,68,82,.7)'); g.addColorStop(1, 'rgba(70,88,110,0)'); fill([[2350, 292], [2380, 288], [2402, 285], [2424, 294], [2440, 302], [2462, 306], [2500, 304], [2540, 312], [2575, 304], [2610, 308], [2610, 460], [2350, 460]], g);
    k.globalCompositeOperation = 'destination-out'; for (const [u, w, v] of [[2403, 13, 352], [2431, 17, 346], [2520, 15, 380], [2560, 20, 372]]) { k.beginPath(); for (const q of [[u - w, 460], [u - w, v + 34], [u - w * 0.7, v + 12], [u, v], [u + w * 0.7, v + 12], [u + w, v + 34], [u + w, 460]]) k.lineTo(...px(...q)); k.fillStyle = 'rgba(0,0,0,.3)'; k.fill(); } const m = k.createLinearGradient(0, S * 0.7, 0, S); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); k.fillStyle = m; k.fillRect(0, 0, S, S); void Q; }, 6.8);
  card(c, views, [[1900, 40], [2260, 40], [2260, 500], [1900, 500]].map(([u, v]) => at.far(u, v, 60)), (k, S) => { k.save(); k.translate(S * 0.62, S * 0.62); k.scale(1, 1.1); const g = k.createRadialGradient(0, 0, 0, 0, 0, S * 0.42); g.addColorStop(0, 'rgba(150,98,50,.42)'); g.addColorStop(0.5, 'rgba(112,72,42,.26)'); g.addColorStop(1, 'rgba(70,46,32,0)'); k.fillStyle = g; k.fillRect(-S, -S, 2 * S, 2 * S); k.restore(); }, 6.85);
  heaven(c, at, views); sparks(c, at, views, tips);
  clouds(c, at, views, [[1250, 440, 900, 200, 1.1, 1.3, 140, 1.5], [640, 380, 700, 160, 0.7, 4.1, 130, 1], [1300, 640, 700, 260, 0.9, 5.5, 62, 1.1], [300, 960, 700, 520, 0.28, 9.1, 60, 1.25], [620, 1260, 760, 420, 0.4, 3.4, 40, 1.05], [1640, 560, 420, 240, 0.7, 8.2, 58, 1.0], [1480, 620, 520, 200, 1.6, 6.6, 66, 0.74], [1330, 560, 240, 180, 1.4, 2.6, 68, 0.74], [1190, 395, 380, 130, 2.0, 8.6, 140, 0.9], [690, 1330, 620, 420, 1.5, 2.2, 25, 0.62], [440, 1380, 700, 330, 1.3, 7.4, 27, 0.6], [2290, 880, 380, 420, 2.6, 4.4, 37, 0.6], [2200, 1010, 460, 300, 1.6, 9.4, 38, 0.55], [410, 980, 340, 460, 1.8, 5.1, 27, 0.42]].map(([u, v, w, h, a, seed, Z, k]) => [u, v, w, h, a * 0.5, seed, Z, k * 0.8]));

  { const P = [[356, 700], [338, 728], [322, 756], [318, 790], [334, 818], [326, 880], [342, 915], [330, 950], [368, 985], [396, 1030], [386, 1090], [416, 1150], [440, 1240], [470, 1449], [500, 1449], [500, 700]], C = [[250, 700], [500, 700], [500, 1449], [250, 1449]].map(([u, v]) => at.onZ(u, v, -24.5));
    card(c, views, C, (k, S, Q) => { k.filter = 'blur(2px)'; k.beginPath(); for (const [u, v] of P) k.lineTo(((u - 250) / 250) * S, ((v - 700) / 749) * S); k.closePath(); k.fillStyle = '#2b2f33'; k.fill(); k.filter = 'none'; k.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 170; i++) { const x = Q(S), y = Q(S), w = Q(14, 90), h = Q(5, 26); k.fillStyle = Q() < 0.55 ? `rgba(12,15,19,${Q(0.15, 0.5)})` : `rgba(74,84,94,${Q(0.08, 0.28)})`; k.beginPath(); for (let j = 0; j < 6; j++) k.lineTo(x + cos((j / 6) * TAU) * w * Q(0.5, 1), y + sin((j / 6) * TAU) * h * Q(0.5, 1)); k.closePath(); k.fill(); } k.globalCompositeOperation = 'destination-out'; const g = k.createLinearGradient(0, S * 0.3, 0, S); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,1)'); k.fillStyle = g; k.fillRect(0, 0, S, S); }, 6.9); }
  // smoke from the candles that were just put out
  for (const [u0, v0, u1, v1, Z, q] of [[950, 90, 1110, 225, 44, 1], [110, 90, 230, 215, 44, 2]]) card(c, views, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => at.far(u, v, Z)), (k, S, Q) => { k.filter = 'blur(4px)'; k.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = Q(TAU), b = Q(0.04, 0.16) * S, o = Q(-0.03, 0.03) * S; let x = S * 0.3 + o, y = S * 0.98; for (let j = 0; j < 40; j++) { const t = j / 40, X = S * (0.3 + 0.4 * t) + o * (1 + 3 * t) + sin(a * 0.35 + q + t * 8) * b * (0.2 + t * 1.3), Y = S * (0.98 - 0.92 * t); k.lineWidth = 2 + t * 9; k.strokeStyle = `rgba(150,140,130,${0.13 * (1 - t) * min(1, t * 8 + 0.3)})`; k.beginPath(); k.moveTo(x, y); k.lineTo(X, Y); k.stroke(); x = X; y = Y; } } }, 7.3);
  mesh(views); if (c.lit) { const m = opens(new T.MeshBasicMaterial({ vertexColors: true })), o = new T.Mesh(c.lit.build(), m); o.name = 'wax'; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose()); }
}
// an opening with a pointed head, as a hole in an outline: its middle, half its width, foot, springing, how pointed
const arch = (x, r, y0, spring, lean) => { const d = r * lean, S = r + d, top = Math.acos(d / S), P = [[x - r, y0]]; for (let i = 0; i <= 12; i++) { const t = i / 12, s = t < 0.5 ? -1 : 1, a = (s < 0 ? t : 1 - t) * 2 * top; P.push([x + s * (cos(a) * S - d), spring + sin(a) * S]); } P.push([x + r, y0]); return P; };

/* ---------- the candles, one by one, as they are painted ---------- */
function painted_wax(c, { at, views, candle, hang, pool, glow }) {
  // [column, row of the wick, row of the foot, how wide in pixels] on a level y
  const row = (y, L) => { for (const [u, v0, v1, w = 11] of L) { const [x, z] = at.floor(u, v1, y), h = max(0.1, at.height(x, z, v0) - y - 0.08); candle(x, z, y, h, (w * at.metre(x, z, y)) / 2); } };
  row(0, [[935, 616, 634, 9], [950, 613, 636, 10], [972, 620, 638, 9], [990, 620, 640, 10], [1010, 620, 640, 9], [1178, 686, 708], [1190, 692, 712], [1207, 698, 718], [1225, 700, 722], [1240, 698, 724], [1253, 706, 724], [1350, 712, 746, 13], [1365, 714, 746, 13], [1380, 698, 742, 14],
    [1555, 806, 832, 13], [1570, 797, 832, 14], [1622, 825, 866, 15], [1640, 853, 874, 11], [1666, 858, 880, 11], [1689, 850, 892, 15], [1713, 876, 902, 12], [1737, 878, 910, 14], [2107, 1004, 1036, 14], [2137, 990, 1050, 20], [2148, 1031, 1068, 15], [2178, 1031, 1068, 15], [2267, 1078, 1118, 16], [2309, 1081, 1150, 27], [2337, 1129, 1170, 17], [2375, 1112, 1174, 24], [2392, 1150, 1194, 20],
    [977, 828, 870, 14], [990, 843, 886, 14], [2016, 1375, 1406, 22], [2056, 1362, 1430, 22], [2072, 1403, 1435, 20], [2111, 1360, 1444, 32], [2161, 1410, 1445, 26]]);
  row(1.18, [[858, 890, 925, 15], [886, 910, 938, 13], [905, 906, 932, 13], [918, 902, 930, 12], [933, 883, 916, 14], [926, 943, 976, 12], [942, 958, 982, 12], [1081, 960, 1000, 17], 
    [856, 836, 862, 13], [881, 770, 797, 11], [896, 785, 804, 10], [918, 794, 811, 10], [1482, 618, 637, 9], [1495, 605, 635, 10], [1505, 617, 637, 9], [1605, 571, 591, 9], [1734, 789, 819, 13], [1760, 674, 694, 9], [1770, 666, 692, 10], [1782, 663, 690, 11], [1835, 639, 657, 9], [1848, 637, 656, 10], [1868, 624, 650, 11], [655, 653, 690, 11], [668, 664, 693, 10], [681, 669, 696, 9], [1040, 590, 607, 9]]);
  row(UP, [[575, 560, 582, 9], [588, 556, 584, 9], [603, 563, 584, 9], [815, 518, 536, 9], [826, 503, 531, 10], [836, 513, 534, 9], [750, 508, 522, 7], [762, 506, 522, 8], 
    [920, 490, 516, 9], [934, 496, 516, 9], [948, 488, 513, 9], [965, 486, 510, 9], [983, 484, 506, 9], [1022, 474, 491, 8], [1035, 467, 490, 8], [1048, 477, 491, 8], [615, 458, 476, 8], [628, 460, 476, 8], [641, 432, 472, 10], [652, 456, 471, 8],
    [1768, 503, 521, 9], [1778, 499, 522, 9], [1791, 503, 523, 9], [1809, 445, 470, 9], [1824, 454, 473, 9], [1845, 451, 477, 9], [1856, 460, 479, 9], [2099, 476, 501, 9], [2109, 480, 507, 9], [2119, 494, 512, 9], [2129, 504, 520, 9], [2146, 498, 520, 9], [2160, 495, 520, 9], [2172, 502, 521, 9], [2187, 498, 520, 9], [1948, 424, 446, 8], [1934, 430, 447, 8]]);
  row(UP + 1.18, [[842, 460, 486, 10], [870, 457, 479, 9], [510, 496, 523, 10], [523, 508, 526, 9], [1684, 445, 467, 9], [1699, 440, 453, 8], [1716, 430, 447, 8], [1727, 460, 480, 8], [1751, 457, 479, 8], [1740, 462, 480, 8], [2232, 483, 504, 9], [2247, 488, 506, 9], [2262, 470, 492, 9]]);
  const sconce = at.far(2443, 915, 15.9); for (const [d, h] of [[-0.15, 0.2], [0, 0.34], [0.15, 0.17]]) candle(sconce[0] + d, sconce[2] - d, sconce[1] + 0.02, h, 0.06);
  for (const [u, v] of [[1130, 454], [1145, 451], [1156, 458]]) { const p = at.onZ(u, v, -25.75); candle(p[0], -25.75, UP, max(0.3, p[1] - UP), 0.12); }
  candle(26.2, 2.9, UP + 1.24, 0.5, 0.1); row(0.9, [[893, 573, 599, 10], [907, 578, 601, 9], [622, 622, 642, 9]]);
  row(1.98, [[116, 627, 649, 12], [129, 616, 647, 12], [148, 613, 640, 11], [159, 611, 642, 13], [181, 613, 636, 9], [268, 590, 621, 12], [294, 596, 619, 9], [309, 594, 615, 9], [331, 572, 609, 13], [356, 582, 603, 9], [434, 565, 606, 12], [447, 587, 606, 9], [474, 565, 602, 12], [487, 581, 599, 9], [500, 562, 598, 11]]); row(9.96, [[109, 252, 280, 11], [136, 252, 280, 11], [155, 229, 279, 16], [183, 249, 277, 10], [202, 260, 275, 9], [220, 247, 274, 10]]);
  for (const [u, a, b] of [[959, 229, 253], [977, 220, 253], [995, 229, 253]]) { const q = at.onZ(u, b, -26.5); candle(q[0], q[2], q[1], (b - a) * at.metre(q[0], q[2], q[1]) * 0.95, 0.14); }
  // on the cornices, the pedestals, the altar
   
  for (const [u, v0, v1, w] of [[1793, 387, 411, 10], [1808, 390, 413, 10], [1820, 378, 413, 11], [1840, 398, 419, 9], [1860, 402, 421, 9], [1868, 404, 421, 9], [1878, 402, 421, 9], [1891, 398, 421, 10], [1902, 400, 420, 9], [1914, 406, 420, 8], [1927, 398, 419, 9], [1938, 402, 418, 8], [1772, 384, 408, 9], [1782, 396, 410, 8], [1829, 392, 414, 9], [1850, 396, 415, 9]]) { const p = at.onX(u, v1, 37.5), k = at.metre(p[0], p[2], p[1]); candle(p[0], p[2], p[1], (v1 - v0) * k - 0.06, (w * k) / 2); }
  row(4.2, [[2140, 428, 454, 11], [2152, 440, 456, 9], [2166, 434, 457, 9], [2180, 436, 459, 9], [2195, 438, 460, 9], [2206, 436, 461, 9], [2238, 432, 461, 10], [2252, 436, 461, 9], [2264, 438, 460, 9], [2288, 420, 455, 10], [2298, 432, 455, 10], [2310, 428, 454, 9], [2320, 430, 454, 8]]);
  for (const [u, v0, v1, x] of [[2018, 368, 398, 44], [2032, 362, 396, 44], [2084, 368, 400, 45.4], [2094, 372, 402, 45.6]]) { const p = at.onX(u, v1, x), y = x < 45 ? DAIS + 1.42 : DAIS; candle(p[0], p[2], p[1], (v1 - v0) * at.metre(p[0], p[2], p[1]) * 0.9, 0.09); c.iron.add(cyl(0.035, 0.05, p[1] - y, 6), [0x3a2c22, 0x8a6a48], { p: [p[0], (p[1] + y) / 2, p[2]] }); c.iron.add(cyl(0.16, 0.06, 0.08, 8), [0x3a2c22, 0x8a6a48], { p }); } candle(43.8, -2.4, DAIS + 3.18, 0.22, 0.05);
  { const L = [[1752, 188], [1782, 172]]; for (const [u, v] of L) { const p = at.far(u, v + 14, 60.8); candle(p[0], p[2], p[1], 0.4, 0.14); } }
  for (const [kind, u, v, y, yaw, k] of [['hallFlowRailB', 1296, 1018, 1.2, -PI / 2, 0.95], ['hallFlowRailC', 1922, 1362, 1.2, -PI / 2, 0.66], ['hallFlowRailB', 875, 924, 1.2, -PI / 2, 0.75], ['hallFlowPost', 1082, 1002, 1.2, -0.3, 0.55], ['hallFlowRailA', 660, 694, 1.2, -PI / 2, 0.62], ['hallFlowRailA', 2112, 531, UP + 1.2, -0.8, 0.8], ['hallFlowRailB', 2246, 500, UP + 1.2, 0, 0.5], ['hallFlowPost', 1698, 460, UP + 1.2, -PI / 2, 0.8], ['hallFlowRailB', 1742, 476, UP + 1.2, -PI / 2, 0.7], ['hallFlowRailA', 1770, 690, 1.2, 0, 0.7], ['hallFlowRailB', 1850, 655, 1.2, 0, 0.8]]) { const [x, z] = at.floor(u, v, y); c.put(kind, x, z, yaw, k, y); }
  // wax that hangs: [how, column, row of the edge, its height, how long, which way it faces]
  for (const [kind, u, v, y, long, yaw] of [['b', 1495, 638, 1.15, 1.3, -0.2], ['e', 1605, 592, 1.15, 0.8, -0.2], ['e', 1734, 822, 1.15, 0.7, -PI / 2], ['b', 1785, 740, 0, 1.6, 0]]) { const [x, z] = at.floor(u, v, y + 0.28); hang(kind, x, z, yaw, long * 1.15, y + 0.28); }
  sheets(c, at); trickles(c);
  for (const [kind, u, v, long] of [['b', 1840, 420, 1.2], ['b', 1888, 421, 1.6], ['b', 1925, 421, 1.3], ['b', 1795, 418, 0.9], ['b', 2165, 460, 1.4], ['b', 2205, 463, 1.0]]) { const p = at.onX(u, v, 36.95); hang(kind, p[0], p[2], -PI / 2, long, p[1]); }
  // on the tower, at the top of the picture, and on the arcade beside it
  for (const [u, v, long] of [[470, -10, 1.9], [500, -12, 1.2], [760, -6, 1.7], [735, -8, 0.9]]) { const p = at.onZ(u, v, -24.55); hang('b', p[0], p[2], 0, long, p[1]); }
  runoff(c, at, 0, [-8.5, -7, 26, 26], RUNS); runoff(c, at, UP, [25, -13, 14, 21], HIGH);
  // the warm light on the piers behind them
  for (const [x, y, z, s] of [[-6, 3.6, -22.4, 1.9], [-3.4, 4.6, -23.6, 1.9], [4, 3.6, -23.2, 1.9], [6.4, 4.2, -23.4, 1.6], [-3.2, 7.4, -23.4, 1], [3.4, 5, -27, 1.6], [2.6, 3.6, -44, 1.2], [3, 5.6, -46, 0.9], [36.2, 5.6, -9, 2], [36.2, 5.6, -6.4, 2], [36.2, 7.4, -7.6, 0.8], [36.2, 5.6, 3, 2], [36.2, 5.6, 5.6, 2], [36.2, 7.4, 4.4, 0.8], [38.4, 6.4, -4.4, 1.8], [38.4, 6.4, 1.6, 1.8], [38, 9.6, -4.6, 1.2], [38, 9.6, 1.8, 1.2], [54, 7, -6, 1.8], [54.4, 9.5, -6, 1.3], [35, 2.6, -8, 0.8], [35, 2.6, 4, 0.8], [34, 2.6, -2, 0.7], [47, 13, -1, 1.6], [43, 14.4, -1, 1], [51, 12, -4, 1.2], [44, 6, -5, 1], [50, 6, -5.4, 1.2], [53, 5, -4, 1.2], [60.6, 7.4, -4, 2.2], [59.8, 5.6, -4, 1.4], [3.4, 1.6, 15.4, 0.4], [4, 5, -26, 1.2], [4, 7.5, -27.5, 0.9], [-4, 7, -23.6, 0.8], [5.4, 6.6, -23.4, 0.8], [0.5, 2.6, -26, 0.8], [30, 3, -8, 0.7], [45, 3.6, -1, 1.2], [3.4, 8.6, -26.6, 2.6], [2.4, 11.2, -26.6, 2.6], [-3, 8.4, -27.5, 1.6], [48, 5, -4, 1.3], [52, 6, -5, 1.4], [51, 9, -6, 1.3], [38, 12.5, -1, 1], [30, 3, 4, 0.7]]) glow(x, y, z, s);
  { const p = at.floor(1922, 1362, 1.2); glow(p[0] - 0.6, 1.8, p[1], 1.3); glow(3.9, 3.8, 14.6, 0.9); glow(2.6, 1.0, 18.6, 1.2); glow(1.4, 0.8, 21, 0.8); glow(3.4, 1.4, 20.4, 0.7); glow(4.4, 9.8, 14.2, 0.22); const e = at.floor(1296, 1018, 1.2); glow(e[0] - 0.4, 1.6, e[1], 0.6); }
}

/* ---------- the other rooms ---------- */
function rooms(c, { block, candle, hang, pool, glow, rail }) {
  const { put, solid, R } = c;
  // the spinners' yard: the frame that once wound the thread for all four spools, kept out of sight of the painter behind the gate
  put('hallWinch', -2.4, -43.6, 1.27, 0.86, UP); for (const [x, z] of [[-3.6, -47.4], [-1.2, -39.8], [-3, -45], [-2.4, -43.4], [-1.8, -41.6]]) solid(x, z, 1.3);
   put('hallDip', 7.5, -37.2, -0.6, 0.9, UP); solid(7.5, -37.2, 0.9); put('hallTub', -4.9, -38.8, 0.3, 0.8, UP); solid(-4.9, -38.8, 1.1);
  for (const [x, z, n] of [[-3.9, -48.6, 3], [-0.6, -49.4, 3], [0.6, -45.4, 2]]) c.crowd(x, z, n, 0.9, UP);
  for (const [x, z, t] of [[-3.7, -38.2, 0.3], [3.4, -45.4, 1.3]]) { put('lampCandelabra', x, z, t, 1.1, UP); solid(x, z, 0.4); } put('hallBarrel', 8, -38.9, 0, 0.9, UP); solid(8, -38.9, 0.6);
  for (let i = 0; i < 8; i++) candle(-1.2 + i * 0.58 + R(-0.15, 0.15), -50.6, UP + 1.18, R(0.2, 0.55), R(0.07, 0.11)); put('hallFlowRailA', 0.6, -50.6, PI, 1.1, UP + 1.18); glow(0.4, 4, -46.6, 1.4);
  for (const [x, z] of [[53.8, -4.6], [53.8, 0.8], [53.9, -2]]) c.crowd(x, z, 2, 0.8, DAIS); glow(53.6, 7, -2, 2); glow(54, 10, -2, 1.2);
  // the terrace
  for (const [x, z, n] of [[35, -10.6, 3], [34.6, 5.6, 3], [29.4, 5.2, 2]]) c.crowd(x, z, n, 0.8, UP);
  // under the canopy: a spindle as tall as two people, with the last of the thread on it
  put('hallLotus', 50.4, 2.7, 0, 0.8, DAIS); solid(50.4, 2.7, 1.4); for (const [x, z, n] of [[53, -6, 3], [53, 3.6, 3], [43, 4.2, 2], [42.6, -6.6, 2]]) c.crowd(x, z, n, 0.85, DAIS);
  glow(48, 9, -1.25, 1.6); glow(-0.6, 3.6, -42, 1.6); glow(-2, 5, -46, 1.4); glow(2.4, 1.8, 24.6, 1.2);
  for (const z of [-9, 6.4]) { rail([41.6, z], [48, z], DAIS); rail([48, z], [54.6, z], DAIS); for (const x of [41.4, 48, 54.8]) { put('hallPost', x, z, 0, 0.87, DAIS); solid(x, z, 0.45); } }
  void block; void candle; void hang; void pool; void R;
}

/* ---------- plain stone made here ---------- */
// Blocks and cut-out walls in the stone of the floor, which takes the light of the candles. tone: how pale
function mason(c, at) {
  let hue = [0.94, 0.965, 0.97], pos, nor, uv, col, ix; let off = 0, smooth = false; const sets = [0, 1, 2, 3, 4, 5].map(() => ({ pos: [], nor: [], uv: [], col: [], ix: [] })), use = (i) => ({ pos, nor, uv, col, ix } = sets[i + off]), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
  const put = (g, x, y, z, tone, yaw, pitch = 0, riser = 1, tile = 8) => {
    const P = g.attributes.position, N = g.attributes.normal, n0 = pos.length / 3, a = c.R(1), b = c.R(1); M.compose(v.set(x, y + c.base, z).clone(), Q.setFromEuler(E.set(pitch, yaw, 0, 'YXZ')), one);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = [N.getX(i), N.getY(i), N.getZ(i)], [s, t] = abs(n[1]) > 0.5 ? [v.x, v.z] : abs(n[0]) > 0.5 ? [v.z, v.y] : [v.x, v.y]; uv.push(s / tile + a, t / tile + b); v.applyMatrix4(M); pos.push(v.x, v.y, v.z); v.set(...n).applyQuaternion(Q); nor.push(v.x, v.y, v.z); const q = abs(n[1]) > 0.5 ? tone : tone * riser; col.push(q * hue[0], q * hue[1], q * hue[2]); }
    if (g.index) for (const i of g.index.array) ix.push(n0 + i); else for (let i = 0; i < P.count; i++) ix.push(n0 + i); g.dispose();
  };
  use(0);
  const own = {
    block: (x, y, z, w, h, d, tone = 1, yaw = 0, riser = 1, tile = 8) => put(box(w, h, d), x, y, z, tone, yaw, 0, riser, tile), slope: (x, y, z, w, h, d, a, tone = 1, yaw = 0) => put(box(w, h, d), x, y, z, tone, yaw, -a, 0.8),
    // an outline [[along, up], ...] with holes in it, `deep` thick, standing on (x, y, z)
    ext(V, holes, x, z, yaw, deep, tone = 1, y = 0) { use(smooth ? 0 : 1); const s = new T.Shape(V.map((p) => new T.Vector2(...p))); for (const h of holes) s.holes.push(new T.Path(h.map((p) => new T.Vector2(...p)))); put(new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false }), x, y, z, tone, yaw, 0, 1, 4.8); use(0); },
    // the same from its outline in the painting, upright at a distance Z ahead of the painter, `deep` towards them
    pane(Z, V, holes, deep, tone = 1, tint = [0.7, 0.8, 0.95]) { const [x, , z] = at.far(1288, 700, Z), on = ([u, v]) => { const p = at.far(u, v, Z); return [((p[0] - x) + (p[2] - z)) * Math.SQRT1_2, p[1]]; }; hue = tint; own.ext(V.map(on), holes.map((h) => h.map(on)), x, z, -PI / 4, deep, tone * 1.6); hue = [0.94, 0.965, 0.97]; },
    // the same with its outline at the front, `deep` away from the painter
    face(Z, V, holes, deep, tone = 1, tint = [0.7, 0.8, 0.95]) { const [x, , z] = at.far(1288, 700, Z), on = ([u, v]) => { const p = at.far(u, v, Z); return [((p[0] - x) + (p[2] - z)) * Math.SQRT1_2, p[1]]; }; hue = tint; own.ext(V.map(on), holes.map((h) => h.map(on)), x + deep * Math.SQRT1_2, z - deep * Math.SQRT1_2, -PI / 4, deep, tone * 1.6); hue = [0.94, 0.965, 0.97]; },
    // cut stones along a line of the painting, w wide on its left hand
    cuts(L, w, n, draw) { const S = [0]; L.forEach((p, i) => { if (i) S.push(S[i - 1] + hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1])); }); const on = (t) => { const s = t * S.at(-1), i = max(1, S.findIndex((e) => e >= s - 1e-6)), a = L[i - 1], b = L[i], l = S[i] - S[i - 1], f = (s - S[i - 1]) / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }; for (let i = 0; i < n; i++) { const e = 0.045, P = [0, 0.5, 1].map((f) => on((i + e + f * (1 - 2 * e)) / n)), W = w * c.R(0.94, 1.06); draw([...P.map(([x, y]) => [x, y]), ...P.reverse().map(([x, y, a, b]) => [x + a * W, y + b * W])], c.R(0.88, 1.1)); } },
    side(X, V, holes, deep, tone = 1, tint = [0.86, 0.9, 0.96]) { const on = ([u, v]) => { const q = at.onX(u, v, X); return [q[2], q[1]]; }; hue = tint; own.ext(V.map(on), holes.map((h) => h.map(on)), X + deep, 0, -PI / 2, deep, tone); hue = [0.94, 0.965, 0.97]; },
    soft(fn) { smooth = true; fn(); smooth = false; },
    hueless(fn) { hue = [0.86, 0.9, 0.96]; const h = hue; void h; fn(); hue = [0.94, 0.965, 0.97]; },
    only(fn) { off = 2; use(0); fn(); off = 0; use(0); }, // what only the painter sees: gone when somebody walks here
    walk(fn) { off = 4; use(0); fn(); off = 0; use(0); }, // and what the painter left out
    rim(Z, L, w, deep, tone = 1.2, tint) { const N = L.map((p, i) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + ((b[1] - a[1]) / l) * w, p[1] - ((b[0] - a[0]) / l) * w]; }); own.pane(Z, [...L, ...N.reverse()], [], deep, tone, tint); },
    rough(x, y, z, w, h, d, tone, yaw, wild = 1, riser = 1) { const near = wild < 1; let g = new T.BoxGeometry(w, h, d, near ? 7 : 4, near ? 6 : 4, 3), P = g.attributes.position, sd = c.R(99), n = (a, b, e) => { const k = sin(a * 12.99 + b * 78.23 + e * 37.72 + sd) * 43758.5; return k - Math.floor(k) - 0.5; }; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), a = X / w * 2, b = Y / h * 2, e = Z / d * 2, l = max(abs(a), abs(b)) > 0.99 ? 1 - (near ? 0.14 : 0.09) * max(0, abs(a) + abs(b) + abs(e) - 1.5) : 1, r = 0.05 * min(w, h) * (near ? 0.45 : wild); P.setXYZ(i, X * l + n(X, Y, Z) * r * 1.6, Y * l + n(Y, Z, X) * r * 1.6, Z * l + n(Z, X, Y) * r * 1.6); } g = g.toNonIndexed(); g.computeVertexNormals(); hue = near ? [0.62, 0.71, 0.78] : [0.74, 0.82, 0.92]; put(g, x, y, z, tone * 1.15, yaw, 0, riser, near ? 5 : 12); hue = [0.94, 0.965, 0.97]; },
    bulk(x, y, z, w, h, d, tone) { use(smooth ? 0 : 1); hue = [0.74, 0.8, 0.9]; put(box(w, h, d), x, y - c.base, z, tone, 0, 0, 1, 4.8); hue = [0.94, 0.965, 0.97]; use(0); },
    shaft(Z, u, v0, v1, r) { const [x, y, z] = at.far(u, v0, Z), y0 = at.height(x, z, v1), k = r * at.metre(x, z, y); hue = [0.7, 0.8, 0.95]; put(cyl(k, k, y - y0, 12), x, (y + y0) / 2, z, 1.6, 0); put(cyl(k * 1.5, k * 1.05, k * 2, 12), x, y - k, z, 1.8, 0); put(cyl(k * 1.3, k * 1.5, k * 1.2, 12), x, y0 + k * 0.6, z, 1.6, 0); hue = [0.94, 0.965, 0.97]; },
    pillar(x, z, r, y0, y1, tone) { put(cyl(r, r, y1 - y0, 14), x, (y0 + y1) / 2, z, tone, 0); put(cyl(r * 1.6, r * 1.05, r * 2.4, 14), x, y1 - r * 1.2, z, tone * 1.1, 0); put(cyl(r * 1.3, r * 1.6, r * 1.3, 14), x, y0 + r * 0.65, z, tone, 0); },
    curl(u, v, Z, r) { const [x, y, z] = at.far(u, v, Z), q = r * at.metre(x, z, y); for (const [k, l, t] of [[1, 0.9, 0.8], [0.72, 1.0, 1.1], [0.4, 1.12, 0.8]]) put(cyl(q * k, q * k, l, 16).rotateX(PI / 2), x, y, z, t, -PI / 4); },
    mesh(views) { for (const [i, make] of [[0, plain], [1, ashlar], [2, plain], [3, ashlar], [4, plain], [5, ashlar]]) { use(i); if (!ix.length) continue; const g = new T.BufferGeometry(), k = opens(make(), make === ashlar); for (const [n, A] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(n, new T.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, k); m.receiveShadow = m.castShadow = true; m.name = 'masonry'; c.w.g.add(m); if (i === 2) k.normalScale?.multiplyScalar(0.15); if (i > 1) views.push((on) => { m.visible = on > 0 === i < 4; }); c.w.g.addEventListener('removed', () => { k.map.dispose(); k.normalMap?.dispose(); k.dispose(); }); } },
  };
  return own;
}
// Four ribs that cross over a square, and the cells between them
function vault(c, x0, x1, z0, z1, y, h) {
  const nx = 16, nz = 12, pos = [], nor = [], uv = [], ix = [], X0 = (x0 + x1) / 2, Z0 = (z0 + z1) / 2, H = (x, z) => { const a = (x - X0) / ((x1 - x0) / 2), b = (z - Z0) / ((z1 - z0) / 2); return y + h * max(sqrt(max(0, 1 - a * a)), sqrt(max(0, 1 - b * b))); };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, e = 0.05; pos.push(x, H(x, z), z); const n = new T.Vector3((H(x + e, z) - H(x - e, z)) / 2 / e, -1, (H(x, z + e) - H(x, z - e)) / 2 / e).normalize(); nor.push(n.x, n.y, n.z); uv.push(i / 5, j / 5); if (i && j) { const q = i * (nz + 1) + j, p = q - nz - 1; ix.push(p - 1, q, p, p - 1, q - 1, q); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); { const k = ashlar(); k.side = T.DoubleSide; k.vertexColors = false; k.color.setRGB(0.8, 0.76, 0.72); k.emissive.setRGB(0.05, 0.036, 0.024); k.emissiveMap = k.map; k.emissiveIntensity = 1.5; opens(k, true); const o = new T.Mesh(g, k); o.name = 'vault'; c.w.g.add(o); c.w.g.addEventListener('removed', () => { k.map.dispose(); k.normalMap?.dispose(); k.dispose(); }); }
  for (const s of [...SIDES]) { const P = Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = x0 + (x1 - x0) * t, z = s > 0 ? z0 + (z1 - z0) * t : z1 - (z1 - z0) * t; return new T.Vector3(x, H(x, z) - 0.12, z); }); c.kit.add(new T.TubeGeometry(new T.CatmullRomCurve3(P), 24, 0.17, 6), [0x3a332c, 0x5e5448], { tex: ['vein', 2] }); }
}
// One candle of the size it is painted, burning. All of them are one mesh
const WAX = [0x5a3218, 0xe4a66a];
const candles = (c) => (x, z, y, h, r, on = true) => {
  const { R, w } = c, a = R(TAU), t = (r *= 0.74) * R(0.88, 0.98), k2 = (c.lit ??= new Kit()); k2.add(cyl(t, r * 1.04, h, 9), WAX, { p: [x, y + h / 2, z], r: [R(-0.03, 0.03), a, R(-0.03, 0.03)] }); k2.add(cyl(r * 1.1, r * 1.45, h * 0.1, 8), [0x5e452e, 0xa07c52], { p: [x, y + h * 0.05, z], r: [0, a, 0] });
  for (let i = 0; i < 2; i++) { const b = a + i * 2.6 + R(0.8), l = h * R(0.25, 0.7); k2.add(cyl(r * 0.16, r * 0.24, l, 5), [0x86592f, 0xe4b070], { p: [x + sin(b) * r * 0.98, y + h - l / 2, z + cos(b) * r * 0.98] }); }
  if (!on) return; const k = min(1.5, 0.55 + r * 3.2); (w.wicks ??= []).push([x, y + h + 0.06, z, 0.21 * k]); w.halos.push([x, y + h + 0.2, z, 0.95 * k, 0xffb05a]);
};

/* ---------- the stone ---------- */
const smudge = (k, Q, S, n) => { for (let i = 0; i < n; i++) { const r = Q(30, 170), x = Q(S), y = Q(S), d = Q() < 0.6, a = d ? Q(0.05, 0.17) : Q(0.04, 0.12); for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { if (x + u + r < 0 || x + u - r > S || y + v + r < 0 || y + v - r > S) continue; const g = k.createRadialGradient(x + u, y + v, 0, x + u, y + v, r); g.addColorStop(0, `rgba(${d ? '24,19,16' : '200,184,160'},${a})`); g.addColorStop(1, `rgba(${d ? '24,19,16' : '200,184,160'},0)`); k.fillStyle = g; k.fillRect(x + u - r, y + v - r, 2 * r, 2 * r); } } },
  grit = (k, Q, S, n) => { for (let i = 0; i < n; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,16,13,${Q(0.06, 0.28)})` : `rgba(214,200,176,${Q(0.03, 0.13)})`; k.fillRect(Q(S), Q(S), Q(1, 4), Q(1, 3)); } };
// The floor as it is painted: courses of worn flags close in tone, thin joints, a crack here and there
function flagstones(c) {
  const S = 2048, M = S / TILE, k = paint(S), Q = rng(2206), rows = []; k.fillStyle = '#4b4037'; k.fillRect(0, 0, S, S); for (let y = 0; y < S; ) { let h = M * Q(0.56, 1.1); if (S - y - h < M * 0.55) h = S - y; rows.push([y, h]); y += h; }
  const wob = (x, y) => (sin((x / S) * TAU * 3 + y * 0.02) + sin((x / S) * TAU * 8 + y * 0.05) * 0.6) * 0.05 * M * (y > 1 && y < S - 1 ? 1 : 0), line = (P, close) => { k.beginPath(); P.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); if (close) k.closePath(); };
  for (const [y, h] of rows) { const cuts = []; let x = 0; while (x < S) { let w = M * Q(0.5, 1.6); if (S - x - w < M * 0.5) w = S - x; cuts.push([x, w, Q(-0.2, 0.2) * M]); x += w; } const shift = Q(S);
    cuts.forEach(([x0, w, lean], i) => { const l2 = cuts[(i + 1) % cuts.length][2], t = Q(0.86, 1.03), hue = Q(-6, 8), seed = (Q() * 1e6) | 0; for (const u of [-S, 0]) { const X = x0 + shift + u, D = rng(seed); if (X > S || X + w < 0) continue; const j = D(0.2, 1.6), up = D(-0.09, 0.05) * M, dn = D(-0.05, 0.09) * M, P = []; const side = (a, b, n) => { for (let e = 0; e < n; e++) { const f = e / n; P.push([a[0] + (b[0] - a[0]) * f + D(-2.6, 2.6), a[1] + (b[1] - a[1]) * f + D(-2.6, 2.6)]); } }, A = [X + lean + j, y + wob(X, y) + j + up], B = [X + w + l2 - j, y + wob(X + w, y) + j + up * 0.4], C = [X + w - l2 - j, y + h + wob(X + w, y + h) - j + dn], E = [X - lean + j, y + h + wob(X, y + h) - j + dn * 0.4]; side(A, B, 6); side(B, C, 5); side(C, E, 6); side(E, A, 5);
      line(P, 1); k.fillStyle = `rgb(${(145 * t + hue) | 0},${(134 * t + hue * 0.7) | 0},${(121 * t + hue * 0.2) | 0})`; k.fill(); worn(k, [A, B, C, E], D, M, 0.02); { k.save(); k.clip(); const a = D(TAU), q = D(0.3, 0.6) * w, X0 = X + w / 2, Y0 = y + h / 2, g = k.createLinearGradient(X0 - cos(a) * q, Y0 - sin(a) * q, X0 + cos(a) * q, Y0 + sin(a) * q); g.addColorStop(0, `rgba(216,198,170,${D(0.03, 0.15)})`); g.addColorStop(1, `rgba(24,19,16,${D(0.05, 0.24)})`); k.fillStyle = g; k.fillRect(X - M, y - M, w + 2 * M, h + 2 * M); for (let e = 0; e < 5; e++) { let a = X + D(w), b = y + D(h); k.lineWidth = D(1, 2.4); k.strokeStyle = D() < 0.5 ? 'rgba(222,206,178,.13)' : 'rgba(24,18,14,.2)'; k.beginPath(); k.moveTo(a, b); for (let d = 0; d < 4; d++) k.lineTo((a += D(-22, 26)), (b += D(-12, 14))); k.stroke(); } k.restore(); } if (D() < 0.09) { k.fillStyle = 'rgba(84,70,58,.35)'; k.fill(); k.save(); k.clip(); for (let e = 0; e < 6; e++) { const a = X + D(w), b = y + D(h); k.beginPath(); for (let d = 0; d < 6; d++) k.lineTo(a + cos((d / 6) * TAU) * D(8, 30), b + sin((d / 6) * TAU) * D(8, 26)); k.closePath(); k.fillStyle = `rgba(${D() < 0.6 ? '126,113,98' : '84,70,58'},.7)`; k.fill(); } k.restore(); } k.save(); k.clip(); k.lineWidth = 7; k.strokeStyle = 'rgba(28,21,17,.3)'; k.stroke(); k.lineWidth = 3.4; k.strokeStyle = `rgba(206,188,160,${D(0.08, 0.2)})`; k.stroke();
      if (D() < 0.5) { let a = P[(D() * 22) | 0], b = P[(D() * 22) | 0]; const L = [a]; for (let e = 1; e < 7; e++) L.push([a[0] + ((b[0] - a[0]) * e) / 7 + D(-7, 7), a[1] + ((b[1] - a[1]) * e) / 7 + D(-7, 7)]); L.push(b); line(L); k.lineWidth = D(1, 2); k.strokeStyle = 'rgba(24,18,14,.6)'; k.stroke(); k.translate(1.5, 1.5); k.lineWidth = 1; k.strokeStyle = 'rgba(210,192,164,.2)'; k.stroke(); k.translate(-1.5, -1.5); }
      for (let nick = 0; nick < 3; nick++) if (D() < 0.42) { const [a, b] = P[(D() * 22) | 0]; k.beginPath(); for (let e = 0; e < 7; e++) k.lineTo(a + cos((e / 7) * TAU) * D(3, 14), b + sin((e / 7) * TAU) * D(3, 11)); k.closePath(); k.fillStyle = 'rgba(34,27,22,.7)'; k.fill(); }
      k.restore(); } }); }
  smudge(k, Q, S, 260); grit(k, Q, S, 30000); const m = lit(stone(k, 0.95), 'hall flags'); m.color.setRGB(0.95, 0.93, 0.91); m.roughness = 0.72; c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); }); return m;
}
// worked stone without a joint in it, eight metres a sheet
const plain = () => { const m = lit(sheet('plain', 1.4, plainly), 'hall flags'); m.roughness = 0.8; m.vertexColors = true; return m; }, ashlar = () => { const m = lit(sheet('ashlar', 2.2, coursed), 'hall flags'); m.roughness = 0.82; m.vertexColors = true; return m; };
// Each of the two is painted once, and every material made of it shares the painting
const kept = new Map();
function sheet(name, bump, draw) {
  const t = kept.get(name), m = stone(t ? paint(32) : draw(), bump); if (!t) { kept.set(name, [m.map, m.normalMap]); return m; }
  m.map.dispose(); m.normalMap?.dispose(); [m.map, m.normalMap] = t; return m;
}
function plainly() {
  const S = 1024, k = paint(S), Q = rng(8841); k.fillStyle = '#7d756a'; k.fillRect(0, 0, S, S); smudge(k, Q, S, 90);
  for (let i = 0; i < 26; i++) { let x = Q(60, S - 60), y = Q(60, S - 60); k.lineWidth = Q(1, 2); k.strokeStyle = 'rgba(24,18,14,.5)'; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 4; j++) k.lineTo((x = clamp((x + Q(-26, 26)) / S) * S), (y = clamp((y + Q(4, 22)) / S) * S)); k.stroke(); }
  grit(k, Q, S, 16000); return k;
}
// courses of cut stone, seven metres a sheet
function coursed() {
  const S = 1024, k = paint(S), Q = rng(4417), n = 8, h = S / n; k.fillStyle = '#38332f'; k.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) { const at = []; let x = 0; while (x < S) { let w = h * Q(0.85, 2.0); if (S - x - w < h * 0.8) w = S - x; at.push([x, w]); x += w; } const off = Q(S); for (const [x0, w] of at) { const t = Q(0.88, 1.07), e = Q(-5, 6), seed = (Q() * 1e6) | 0; for (const u of [-S, 0]) { const D = rng(seed), X = ((x0 + off) % S) + u + 2, Y = j * h + 2, W = w - 5, H = h - 5; if (X + W < 0) continue; const P = [], put = (a, b) => P.push([a + D(-1.8, 1.8), b + D(-1.8, 1.8)]); for (let i = 0; i < 6; i++) put(X + 4 + ((W - 8) * i) / 5, Y); for (let i = 1; i < 4; i++) put(X + W, Y + (H * i) / 4); for (let i = 5; i >= 0; i--) put(X + 4 + ((W - 8) * i) / 5, Y + H); for (let i = 3; i > 0; i--) put(X, Y + (H * i) / 4);
    k.save(); k.beginPath(); P.forEach((p, i) => (i ? k.lineTo(...p) : k.moveTo(...p))); k.closePath(); k.fillStyle = `rgb(${(118 * t + e) | 0},${(113 * t + e) | 0},${(107 * t + e * 0.7) | 0})`; k.fill(); k.clip(); for (let i = 0; i < 9; i++) { const a = X + D(W), b = Y + D(H), q = D(8, 40), g = k.createRadialGradient(a, b, 0, a, b, q), c = D() < 0.6 ? '22,18,15' : '206,192,168'; g.addColorStop(0, `rgba(${c},${D(0.08, 0.26)})`); g.addColorStop(1, `rgba(${c},0)`); k.fillStyle = g; k.fillRect(a - q, b - q, 2 * q, 2 * q); }
    k.lineWidth = 7; k.strokeStyle = 'rgba(18,14,12,.26)'; k.beginPath(); k.moveTo(X, Y + H); k.lineTo(X + W, Y + H); k.lineTo(X + W, Y); k.stroke(); k.lineWidth = 5; k.strokeStyle = 'rgba(228,214,188,.2)'; k.beginPath(); k.moveTo(X, Y + H); k.lineTo(X, Y); k.lineTo(X + W, Y); k.stroke(); if (D() < 0.25) { let a = X + D(W), b = Y; k.lineWidth = 1.6; k.strokeStyle = 'rgba(16,12,10,.7)'; k.beginPath(); k.moveTo(a, b); for (let i = 0; i < 5; i++) k.lineTo((a += D(-12, 12)), (b += H / 5)); k.stroke(); } k.restore(); } } }
  smudge(k, Q, S, 80); grit(k, Q, S, 16000); return k;
}
// The great seal: a kerb of long stones, a round of flags, a band of letters nobody reads now, and a worn boss
function runes(c) {
  const S = 1024, k = paint(S), Q = rng(606), M = 1.03; k.translate(S / 2, S / 2); k.scale(S / 2 / M, S / 2 / M); k.fillStyle = '#231d19'; k.beginPath(); k.arc(0, 0, 1.0, 0, TAU); k.fill();
  const course = (a, b, n, lo, hi) => { const o = Q(TAU); for (let i = 0; i < n; i++) { const t0 = o + ((i + Q(-0.03, 0.03)) / n) * TAU + 0.002 / b, t1 = o + ((i + 0.98) / n) * TAU, v = Q(lo, hi) * 112; k.fillStyle = `rgb(${v | 0},${(v * 0.92) | 0},${(v * 0.83) | 0})`; k.beginPath(); k.arc(0, 0, b - 0.005, t0, t1); k.arc(0, 0, a + 0.005, t1, t0, true); k.closePath(); k.fill(); } }, line = (r, w, col) => { k.lineWidth = w; k.strokeStyle = col; k.beginPath(); k.arc(0, 0, r, 0, TAU); k.stroke(); };
  course(0.86, 1.0, 22, 0.88, 1.04); course(0.54, 0.86, 13, 0.8, 1.0); course(0.33, 0.54, 1, 0.88, 0.88); course(0, 0.33, 1, 0.98, 0.98);
  for (const r of [0.86, 0.54, 0.505, 0.365, 0.33]) { line(r, 0.011, 'rgba(18,13,10,.6)'); line(r - 0.012, 0.008, 'rgba(206,188,158,.3)'); }
  for (let i = 0; i < 46; i++) { k.save(); k.rotate((i / 46) * TAU); k.translate(0, -0.435); k.lineWidth = 0.011; k.strokeStyle = 'rgba(20,14,11,.85)'; k.beginPath(); for (let j = 0; j < 3; j++) { const x = Q(-0.022, 0.022), y = Q(-0.045, 0.045); k.moveTo(x, -0.045 * Q()); k.lineTo(Q(-0.022, 0.022), y); k.lineTo(x, 0.045 * Q()); } k.stroke(); k.restore(); }
  k.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60; i++) { const a = Q(TAU), d = sqrt(Q()), r = Q(0.05, 0.3), x = cos(a) * d, y = sin(a) * d, g = k.createRadialGradient(x, y, 0, x, y, r), q = Q() < 0.6 ? '22,16,12' : '200,176,140'; g.addColorStop(0, `rgba(${q},${Q(0.06, 0.22)})`); g.addColorStop(1, `rgba(${q},0)`); k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 30000; i++) { const a = Q(TAU), d = sqrt(Q()); k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(210,190,160,${Q(0.03, 0.12)})`; k.fillRect(cos(a) * d, sin(a) * d, Q(0.001, 0.005), Q(0.001, 0.005)); }
  const m = lit(stone(k, 1.8, true), 'hall rings'); m.color.setRGB(1.46, 1.36, 1.22); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
  return (x, z, r, y = 0) => { const o = new T.Mesh(new T.PlaneGeometry(2 * r * M, 2 * r * M).rotateX(-PI / 2), m); o.position.set(x, y + 0.022, z); o.rotation.y = c.R(TAU); o.receiveShadow = true; o.renderOrder = -1; c.w.g.add(o); };
}
// What lies below the walks is painted cold and dark: the same models, their stone tinted
// the painted sky, 48 x 27 patches of it
function firmament(c) {
  if (c.sky) return c.sky; const W = 48, H = 27, raw = Uint8Array.from(atob(SKY), (q) => q.charCodeAt(0)), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; c.w.g.addEventListener('removed', () => tex.dispose()); return (c.sky = tex);
}
function tinted(c, at, views) {
  const sky = { value: firmament(c) }, seen = { value: 1 }, n = (x) => x.toFixed(5); views.push((on) => { seen.value = on; });
  let flags;
  // and the mist takes them, the deeper and the further off the more
  const made = new Map(), dye = (m, rgb, mist, flat = 0, high = false) => { const id = m.uuid + rgb + mist + flat + high; if (!made.has(id)) { const q = m.clone(); q.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); if (high) tall(s); if (!mist) return; s.uniforms.skyS = sky; s.uniforms.skyOn = seen;
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vVeil;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        q = instanceMatrix * q;
      #endif
      vVeil = (modelMatrix * q).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vVeil; uniform sampler2D skyS; uniform float skyOn;\nvoid main() {').replace('#include <opaque_fragment>', `#include <opaque_fragment>
      { float deep = smoothstep(-5., -23., vVeil.y), off = dot(vVeil.xz, vec2(.7071, -.7071)); deep = max(max(deep * .9, smoothstep(34., 78., off) * .7), smoothstep(85., 130., off) * .9); float sunk = smoothstep(38., 52., off) * smoothstep(3., -4., vVeil.y); deep = max(max(deep, sunk), smoothstep(12., 26., off) * smoothstep(1., -11., vVeil.y) * .82); vec3 e = vVeil - vec3(${n(at.eye.x)}, ${n(at.eye.y)}, ${n(at.eye.z)}); float Z = (e.x - e.z) * .70711, X = (e.x + e.z) * .70711, d = Z * ${n(Math.cos(at.tilt))} - e.y * ${n(Math.sin(at.tilt))};
        vec2 pic = vec2(1288. + ${n(at.f)} * X / d, ${n(at.pp)} - ${n(at.f)} * (e.y * ${n(Math.cos(at.tilt))} + Z * ${n(Math.sin(at.tilt))}) / d) / vec2(2576., 1449.);
        vec3 air = mix(vec3(.026, .036, .056), vec3(.05, .066, .1), max(sunk, smoothstep(-4., -24., vVeil.y))); if (d > 1.) air = mix(air, pow(texture2D(skyS, clamp(pic, .01, .99)).rgb * .5, vec3(2.2)), skyOn); gl_FragColor.rgb = mix(gl_FragColor.rgb, air, deep); }`); };
    const key = m.customProgramCacheKey(); q.customProgramCacheKey = () => key + (mist ? 'veil' : '') + (high ? 'tall' : ''); q.color.multiply(new T.Color(...rgb)); if (flat && q.normalScale) q.normalScale = m.normalScale.clone().multiplyScalar(flat); made.set(id, q); } return made.get(id); };
  const TALL = /^hall(Edge|Spindle(Under|Gate|Shrine|Arcade|Pier))/, DYES = [[/^hall(Edge|SpindleUnder)/, [0.48, 0.54, 0.62], 1, 0.2], [/^hallSpindleShrine/, [0.68, 0.79, 0.98], 0, 0.5], [/^hallSpindle(Gate|Arcade)/, [0.62, 0.86, 1.26], 0, 0.5], [/^hallSpindleCrane/, [0.98, 0.94, 0.92], 0], [/^(lamp|hall)Chandelier/, [0.62, 0.66, 0.74], 0], [/^hall(SpindleTower|Turret|Spire|Keep)/, [0.64, 0.7, 0.8], 1], [/^hall(Rail|Post)/, [0.5, 0.54, 0.585], 0], [/^hallSpindlePier/, [0.6, 0.71, 0.88], 0, 0.45], [/^hallSpindleSpool/, [1, 1, 1], 0, 0.35], [/^hallSoulSaint/, [0.5, 0.48, 0.47], 0], [new RegExp(`^(${Object.values(DRIP).map((d) => d[0]).join('|')})`), [0.5, 0.52, 0.53], 1], [/^hallFlow/, [0.72, 0.72, 0.72], 1], [/^hallAltar/, [0.8, 0.68, 0.55], 0], [/^hallHeap/, [0.84, 0.68, 0.5], 0], [/^masonry/, [1, 1, 1], 1]];
  c.w.g.addEventListener('childadded', ({ child }) => { child.traverse((o) => { if (o.isMesh && o.material === paving()) o.material = flags ??= flagstones(c); }); const t = DYES.find(([n]) => n.test(child.name)) ?? (child.isMesh && !child.name && child.material.isMeshStandardMaterial ? [0, [1, 1, 1], 1] : null); if (t) child.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent) o.material = dye(o.material, t[1], t[2], t[3], TALL.test(child.name)); }); });
  c.w.g.addEventListener('removed', () => { for (const m of made.values()) m.dispose(); });
}

/* ---------- wax that hangs in sheets, traced from the painting ---------- */
// [the wall it is on: across x = c as [1, c], across z = c as [0, c], or from one point to another; its upper edge in pixels; how far each column hangs, in pixels]
const SHEETS = [
  [[0,-23.02], [[106, 650], [150, 640], [224, 632]], '4 7 9 13 21 32 47 48 30 21 23 26 31 40 36 20 12 13 14 16 21 30 39 46 58 70 74 90 124 116 89 114 136 121 106 93 58 24 14 15 21 34 46 44 26 12 8 4'], // w1
  [[0,-23.02], [[280, 626], [330, 612], [392, 606]], '6 16 33 51 57 44 26 16 16 20 32 47 55 54 56 66 76 89 111 136 153 138 92 65 66 71 67 48 36 38 46 45 26 12 8 9 13 17 13 7 4 2 2 2 2 2'], // w2
  [[0,-21.5], [[440, 612], [490, 602], [536, 598]], '4 8 10 9 9 9 9 9 10 12 16 22 39 55 50 44 48 50 67 106 119 79 43 34 30 25 20 17 17 18 17 12 9 8 6 4 2 2 2'], // w3
  [[1,-5.62], [[628, 720], [660, 728], [690, 745]], '12 44 79 94 106 133 161 151 102 73 65 52 46 46 47 59 64 47 31 24 20 20 19 14 6 2'], // rail
  [[1,-8.25], [[842, 944], [870, 962], [892, 980]], '2 2 3 12 21 19 7 4 10 21 36 43 36 24 20 26 30 18 4 2 2'], // left
  [[1,-8.4], [[886, 1040], [905, 1036], [955, 1068]], '2 4 10 20 34 42 52 70 64 40 28 20 7 2 2 2 17 46 48 34 28 26 26 27 27 24 13 4'], // left2
  [[-8.0,2.72,-5.2,3.62], [[1062, 1080], [1105, 1074], [1154, 1078]], '2 5 14 24 32 30 25 24 22 40 74 83 61 39 33 38 48 68 98 136 172 187 168 117 74 58 48 36 28 34 48 44 20 10 12 11 7 3'], // bast
  [[1,-5.4], [[1218, 1076], [1290, 1108], [1376, 1168]], '7 18 32 44 42 27 20 26 36 56 94 128 128 96 58 40 34 30 36 42 34 28 27 28 39 58 78 94 102 97 85 84 105 141 128 67 82 138 110 66 58 52 44 33 22 18 18 34 64 74 53 32 24 22 19 16 15 13 11 8 6 4 2 2'], // front
  [[0,3.42], [[1768, 734], [1784, 738], [1802, 734]], '8 20 26 25 24 25 40 67 80 70 46 29 22 10'], // s1
  [[0,3.42], [[1838, 706], [1870, 694], [1904, 684]], '6 14 20 31 51 60 48 32 24 30 56 89 113 130 136 126 98 78 76 62 28 12 13 30 63 59 21'], // s2
  [[25.9,4.9,28.5,7.6], [[2084, 572], [2130, 566], [2190, 570]], '3 6 20 31 22 10 10 14 36 56 49 38 31 19 14 14 16 52 106 116 98 85 80 76 66 54 53 69 88 81 58 37 25 22 29 39 43 46 43 29 18 11 4'], // corner
  [[0,7.62], [[2230, 552], [2250, 542], [2268, 532]], '4 13 25 38 51 66 81 88 88 82 72 67 64 57 40 14'], // corner2
  [[0,7.9], [[2306, 458], [2322, 456], [2340, 452]], '5 11 16 33 64 80 80 80 80 80 69 48 26 9'], // plinth
  [[0,-24.6], [[1008, 498], [1035, 492], [1060, 490]], '3 5 7 13 25 34 35 43 62 67 62 67 62 52 62 60 38 30 33 26 11 3'], // n1
  [[0,-24.6], [[1126, 476], [1148, 474], [1172, 474]], '4 12 19 16 17 22 20 20 26 43 72 96 95 75 52 33 26 18 7'], // n2
  [[0,-23.98], [[104, 284], [165, 286], [230, 280]], '2 4 10 20 21 11 7 8 10 21 38 36 18 12 16 14 15 24 43 64 68 72 100 116 114 112 95 71 66 64 48 39 39 42 63 100 98 53 24 28 27 14 12 24 39 36 18 18 28 18 5'], // top
  [[1,25.9], [[1658, 500], [1670, 496], [1686, 500]], '19 52 69 64 54 54 50 29 14 11 6 2'], // tn
  [[1, -5.8], [[604, 900], [612, 850], [618, 835], [626, 850], [636, 890], [646, 935]], '60 180 206 204 196 190 186 194 246 262 232 120 40', 3.5, 0.62], // on the wall under the walk, half worn away
  [[1, -5.75], [[487, 1085], [500, 1062], [530, 1045], [545, 985], [551, 965], [560, 1010], [590, 1040], [605, 1015], [622, 1000]], '20 50 94 116 60 72 128 150 112 60 40 50 60 45 80 112 122 110 70 45 40 40 38 36 40 40 38 40 45 52 92 134 112 60 50 60 60 50 20', 3.5, 0.55]];
function sheets(c, at) {
  const pos = [], col = [], ix = [], Q = rng(1212), ROWS = 15;
  for (const [W, T, LEN, step = 2.5, dim = 1] of SHEETS) {
    const L0 = LEN.split(' ').map(Number), L = Array.from({ length: L0.length * 2 - 1 }, (_, i) => (i % 2 ? ((L0[i >> 1] + L0[(i >> 1) + 1]) / 2) * Q(0.8, 1.12) : L0[i >> 1])), [a, n] = W.length > 2 ? [[W[0], W[1]], [-(W[3] - W[1]), W[2] - W[0]]] : W[0] ? [[W[1], 0], [-1, 0]] : [[0, W[1]], [0, 1]], l = hypot(...n); n[0] /= l; n[1] /= l;
    const top = (u) => { const i = max(0, T.findIndex((p) => p[0] >= u) - 1), [p, q] = [T[i], T[i + 1] ?? T[i]]; return u >= T.at(-1)[0] ? T.at(-1)[1] : p[1] + ((q[1] - p[1]) * clamp((u - p[0]) / (q[0] - p[0] || 1))); }, { eye } = at;
    const cols = L.map((d, i) => { const u = T[0][0] + (i * step) / 2, v = top(u), p = at.far(u, v, 1), t = ((a[0] - eye.x) * n[0] + (a[1] - eye.z) * n[1]) / ((p[0] - eye.x) * n[0] + (p[2] - eye.z) * n[1]), x = eye.x + (p[0] - eye.x) * t, y = eye.y + (p[1] - eye.y) * t, z = eye.z + (p[2] - eye.z) * t; return { x, y, z, d: max(0.02, y - at.height(x, z, v + d)), s: 0, w: 1, b: Q(0.04, 0.42), h: Q(-0.03, 0.05) }; }); let wet = 1; for (const q of cols) { wet += (Q(0.4, 1.5) - wet) * 0.5; q.w = wet * dim; }
    cols.forEach((q, i) => { if (i) q.s = cols[i - 1].s + hypot(q.x - cols[i - 1].x, q.z - cols[i - 1].z); }); const o = pos.length / 3, N = cols.length, R = ROWS + 2, seed = Q(9);
    cols.forEach((q, i) => { for (let j = -1; j <= ROWS; j++) {
      const f = max(0, j) / ROWS, e = f ** 1.2 * q.d, edge = (h) => { let k = i; while (cols[k + h] && cols[k + h].d > e) k += h; const m = cols[k + h]; return abs(cols[k].s - q.s) + (m ? abs(m.s - cols[k].s) * clamp((cols[k].d - e) / (cols[k].d - m.d || 1)) : 0); };
      const b = min(edge(-1), edge(1), (q.d - e) * 0.4 + 0.012), full = sqrt(clamp(b / 0.17)), fold = 0.45 * sin(q.s * 13 + seed + e * 0.7) + 0.4 * sin(q.s * 29 + seed * 3 - e * 1.1) + 0.45 * sin(q.s * 47 + e * 2.3), out = j < 0 ? -q.b : 0.02 + 0.13 * full + 0.055 * fold * clamp(b / 0.09) - 0.06 * clamp(1 - e / 0.12), y = j < 0 ? 0.02 : j === 0 ? 0.03 + q.h : 0;
      pos.push(q.x + n[0] * out, q.y - e + y, q.z + n[1] * out); const m = clamp(e / 1.9), k = (0.26 + 0.42 * full + 0.3 * fold * full) * q.w * (j < 0 ? 0.6 : 1); col.push((0.62 - 0.22 * m) * k, (0.56 - 0.12 * m) * k, (0.44 + 0.02 * m) * k);
      if (i && j >= 0) { const A = o + i * R + j + 1; ix.push(A - 1, A - R - 1, A - R, A - 1, A - R, A); }
    } }); void N;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = opens(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: T.DoubleSide, emissive: 0x0b0d10 }), true), o = new T.Mesh(g, m); o.name = 'drapes'; o.receiveShadow = true; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose());
}

/* ---------- carving ---------- */
// A band of leaves that wind along a stem, between two fillets: [from, to, its middle, how high, how far out from that line]
function carved(c, list) {
  const S = 1024, k = paint(S), Q = rng(909); k.fillStyle = '#4a4540'; k.fillRect(0, 0, S, S); k.save(); k.scale(S / 4, S); // four high, one up
  const stroke = (P, w) => { for (const [e, col, dx, dy] of [[w * 1.5, 'rgba(18,14,12,.5)', 0.012, 0.03], [w, '#6f675d', 0, 0], [w * 0.42, '#8c8477', -0.004, -0.016]]) { k.lineWidth = e; k.strokeStyle = col; k.lineCap = 'round'; k.beginPath(); P.forEach(([x, y], i) => (i ? k.lineTo(x + dx, y + dy) : k.moveTo(x + dx, y + dy))); k.stroke(); } };
  for (let h = -1; h < 5; h++) { const s = ((h + 4) % 2) * 2 - 1, X = h + 0.5; stroke(Array.from({ length: 13 }, (_, i) => [h + i / 12, 0.5 + s * 0.27 * sin((i / 12) * PI)]), 0.07); stroke(Array.from({ length: 22 }, (_, i) => { const a = -s * PI / 2 * 0 + i * 0.42 * s, r = 0.25 * (1 - i / 25); return [X + cos(a + PI) * r, 0.5 + s * 0.02 + sin(a + PI) * r]; }), 0.055); for (const [x, y, a] of [[0.12, -s * 0.24, 0.6], [0.86, -s * 0.26, 2.4], [0.5, 0, 0]]) for (let i = -1; i < 2; i++) { const b = a * s + i * 0.6; stroke([[h + x, 0.5 + y], [h + x + cos(b) * 0.13, 0.5 + y + sin(b) * 0.15]], 0.06); } }
  k.restore(); for (const [y, h, col] of [[0, 0.06, '#7d756a'], [0.06, 0.03, '#1c1714'], [0.91, 0.03, '#1c1714'], [0.94, 0.06, '#7d756a']]) { k.fillStyle = col; k.fillRect(0, y * S, S, h * S); } smudge(k, Q, S, 40); grit(k, Q, S, 16000);
  const pos = [], nor = [], uv = [], ix = []; for (const [a, b, y, h, out = 0.3] of list) { const l = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], o = pos.length / 3, u = Q(); for (const [p, t] of [[a, 0], [b, l / h / 4]]) for (const f of [1, 0]) { pos.push(p[0] + n[0] * out, y + (f - 0.5) * h, p[1] + n[1] * out); nor.push(n[0], 0, n[1]); uv.push(u + t, f); } ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = opens(lit(stone(k, 2.6), 'hall frieze'), true); m.vertexColors = false; m.roughness = 0.75; const o = new T.Mesh(g, m); o.name = 'masonry'; o.receiveShadow = true; c.w.g.add(o); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
}
// Candles far off, there only for the painter: their flames are points
function sparks(c, at, views, list) {
  const pos = [], size = []; for (const [p, s] of list) { pos.push(...p); size.push(s); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('size', new T.Float32BufferAttribute(size, 1));
  const m = new T.ShaderMaterial({ uniforms: { on: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float size; uniform float on; void main(){ vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=size*12.*projectionMatrix[1][1]*540./-q.z*step(.01,on); }', fragmentShader: `uniform float on; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q), f=smoothstep(.16,.04,length(vec2(q.x*2.1,q.y+.03+.0*q.x))); gl_FragColor=vec4((vec3(1.,.42,.12)*.07*pow(max(0.,1.-r),2.4)+vec3(1.,.82,.5)*f)*on,1.);
    #include <colorspace_fragment>
  }` }), o = new T.Points(g, m); o.name = 'sparks'; o.renderOrder = 7.4; c.w.g.add(o); views.push((on) => { o.visible = on > 0; m.uniforms.on.value = on; }); c.w.g.addEventListener('removed', () => m.dispose());
}

/* ---------- rope and wax ---------- */
// A laid rope through these points. With burns it is only what glows in it: [where, how far to either side, how hot]
let hemp;
function twine(points, r, burns) {
  hemp ??= Object.assign(opens(new T.MeshStandardMaterial({ color: 0x9c8470, roughness: 0.9, vertexColors: true })), { userData: { keep: true } });
  const C = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), false, 'centripetal'), L = C.getLength(), m = Math.ceil(L * 14), n = 8, pos = [], col = [], ix = [], p = new T.Vector3(), t = new T.Vector3(), up = new T.Vector3(0.01, 1, 0.02).normalize(), side = new T.Vector3(), top = new T.Vector3();
  for (let i = 0; i <= m; i++) { C.getPointAt(i / m, p); C.getTangentAt(i / m, t); side.crossVectors(t, abs(t.y) > 0.9 ? X : up).normalize(); top.crossVectors(side, t); const s = (i / m) * L, heat = burns ? burns.reduce((a, [w, d, k]) => max(a, k * clamp(1 - abs(i / m - w) / d) ** 1.7), 0) : 1; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, f = abs(sin(1.5 * a - s * 14)), q = r * (0.78 + 0.28 * f ** 0.6), h = 0.3 + 0.95 * f ** 1.2; pos.push(p.x + (side.x * cos(a) + top.x * sin(a)) * q, p.y + (side.y * cos(a) + top.y * sin(a)) * q, p.z + (side.z * cos(a) + top.z * sin(a)) * q); if (burns) col.push(heat * (0.12 + 0.42 * f), heat * heat * (0.01 + 0.07 * f), heat * heat * 0.012); else col.push(h, h * 0.93, h * 0.84); if (i < m) { const j = (k + 1) % n, A = i * n; ix.push(A + k, A + n + j, A + j, A + k, A + n + k, A + n + j); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new T.Mesh(g, hemp); o.castShadow = o.receiveShadow = true; o.name = 'rope'; return o;
}
// What is wound on the spools, turn by turn, and the bound wheels at their ends. The axle lies along z
function reels(c, drums, works) {
  const N = 15, n = 28, pos = [], uv = [], ix = [], Q = rng(88); for (const [x, y, z, k] of drums) {
    for (let i = 0; i < N; i++) { const w = (2.68 / N) * k, r = (0.7 + 0.05 * sin(i * 1.7) + Q(-0.03, 0.03)) * k, z0 = z + (-1.34 + (i + 0.5) * (2.68 / N)) * k, o = pos.length / 3, u0 = Q(); for (let s = 0; s <= n; s++) for (let j = 0; j < 5; j++) { const a = (s / n) * TAU, b = (j / 4) * PI, R = r + sin(b) * w * 0.55; pos.push(x + sin(a) * R, y + cos(a) * R, z0 - cos(b) * w * 0.52 + (s / n - 0.5) * w * 0.9); uv.push(u0 + (s / n) * 14, j / 4); if (s && j) { const A = o + s * 5 + j; ix.push(A - 6, A - 5, A, A - 6, A, A - 1); } } }
    for (const s of SIDES) { const Z = z + s * 1.42 * k, at2 = (g, col, d, more = {}) => works.add(g.rotateX(PI / 2), col, { p: [x, y, Z + s * d * k], ...more }); at2(cyl(1.0 * k, 1.0 * k, 0.12 * k, 32), [0x3a281c, 0x6e4e38], 0); { const T0 = new T.TorusGeometry(1.0 * k, 0.055 * k, 6, 32); works.add(T0, [0x2e2b29, 0x746e68], { p: [x, y, Z] }); } for (let i = 0; i < 10; i++) { const a = (i / 10) * PI; works.add(box(0.018 * k, 1.9 * k, 0.13 * k), [0x120c08, 0x1c130d], { p: [x, y, Z], r: [0, 0, a] }); } at2(cyl(0.2 * k, 0.24 * k, 0.24 * k, 14), [0x2a2626, 0x6a625c], 0.08); at2(cyl(0.075 * k, 0.075 * k, 1.7 * k, 10), [0x2a2626, 0x7a726a], 0.4); } }
  const S = 128, k = paint(S), M = S / 4; for (let i = -4; i < 9; i++) { k.fillStyle = '#1c130d'; k.beginPath(); k.moveTo(i * M, 0); k.lineTo(i * M + M, 0); k.lineTo(i * M + M + S * 0.75, S); k.lineTo(i * M + S * 0.75, S); k.fill(); for (const [a, b, col] of [[0.1, 0.9, '#54463a'], [0.24, 0.78, '#746250'], [0.36, 0.6, '#96806a']]) { k.fillStyle = col; k.beginPath(); k.moveTo(i * M + a * M, 0); k.lineTo(i * M + b * M, 0); k.lineTo(i * M + b * M + S * 0.75, S); k.lineTo(i * M + a * M + S * 0.75, S); k.fill(); } }
  const map = new T.CanvasTexture(k.canvas); map.wrapS = map.wrapT = T.RepeatWrapping; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const m = opens(new T.MeshStandardMaterial({ map, roughness: 0.9 })), m2 = opens(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 })); for (const [G, K, name] of [[g, m, 'coils'], [works.build(), m2, 'works']]) { const o = new T.Mesh(G, K); o.name = name; o.castShadow = o.receiveShadow = true; c.w.g.add(o); } c.w.g.addEventListener('removed', () => { map.dispose(); m.dispose(); m2.dispose(); });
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
// Wax that has come down the steps, tread by tread
function trickles(c) {
  const k = new Kit(), Q = rng(303), ball = new T.SphereGeometry(1, 10, 6), pat = (x, y, z, a, b, d) => k.add(ball.clone(), [0x7c7466, 0xaca290], { p: [x, y, z], s: [a, b, d] });
  const down = (x, z, d, y0, y1, run, n, lanes) => { const h = (y1 - y0) / n, t = run / n; for (let i = 0; i < n; i++) for (const [off, wide, from, to, sway] of lanes) { if (i / n < from || i / n > to) continue; const o = off + sin(i * 0.9 + off) * sway, w = wide * Q(0.5, 1.1), s = (i + 0.5) * t; const X = x + d[0] * s + d[1] * o, Z = z + d[1] * s - d[0] * o, Y = y0 + h * (i + 1); for (let j = 0; j < 5; j++) { const e = Q(-0.6, 0.6) * w, b = w * Q(0.25, 0.6); pat(X + d[1] * e, Y, Z - d[0] * e, d[0] ? t * Q(0.5, 0.75) : b, 0.022, d[0] ? b : t * Q(0.5, 0.75)); } for (let j = 0; j < 3; j++) { const e = o + Q(-0.8, 0.8) * w, l = Q(0.35, 0.95) * h; pat(x + d[0] * i * t + d[1] * e, Y - l / 2, z + d[1] * i * t - d[0] * e, d[0] ? 0.05 : Q(0.05, 0.14), l / 2 + 0.03, d[0] ? Q(0.05, 0.14) : 0.05); } } };
  down(0.55, -17.85, [0, -1], 0, UP, 6.35, 10, [[-3.9, 0.7, 0.45, 1, 0.3], [-4.4, 0.45, 0.1, 0.5, 0.1], [3.9, 0.6, 0, 0.45, 0.2], [4.1, 0.6, 0.6, 1, 0.2]]); down(20.9, -0.95, [1, 0], 0, UP, 5.3, 10, [[-3.25, 0.75, 0, 1, 0.3], [-2.6, 0.45, 0.4, 1, 0.3], [3.2, 0.6, 0, 1, 0.25], [2.6, 0.3, 0.5, 1, 0.2]]);
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 }), o = new T.Mesh(k.build(), m); o.name = 'trickles'; o.receiveShadow = true; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose());
}
function runoff(c, at, y, [X0, Z0, W, D], list) {
  let k = paint(list === RUNS ? 2048 : 1536); const S = W * 118, N = list === RUNS ? 2048 : 1536, Q = rng(515), px = ([u, v]) => { const [x, z] = at.floor(u, v, y); return [((x - X0) / W) * S, ((z - Z0) / D) * S]; }, all = list.map((L) => L.map(px)), m1 = S / W;
  for (const P of [...all]) for (let i = 0; i < 3; i++) { const [x, y0] = P[(Q() * P.length) | 0], r = Q(0.03, 0.09) * m1, X1 = x + Q(-0.4, 0.4) * m1, Y1 = y0 + Q(-0.4, 0.4) * m1; all.push(Array.from({ length: 7 }, (_, j) => [X1 + cos((j / 7) * TAU) * r * Q(0.6, 1.3), Y1 + sin((j / 7) * TAU) * r * Q(0.6, 1.3)])); }
  const blob = (P) => { k.beginPath(); P.forEach(([x, z], i) => { const [u, v] = P[(i + 1) % P.length]; if (!i) k.moveTo((x + P.at(-1)[0]) / 2, (z + P.at(-1)[1]) / 2); k.quadraticCurveTo(x, z, (x + u) / 2, (z + v) / 2); }); k.closePath(); };
  // the soft dark round each is painted once, small, and drawn large: a filter on every path took half a minute
  const main = k; k = paint(N / 6); k.scale(N / 6 / S, N / 6 / S); for (const P of all) { blob(P); k.fillStyle = 'rgba(20,15,11,.5)'; k.lineWidth = 10; k.strokeStyle = 'rgba(20,15,11,.3)'; k.stroke(); k.fill(); } main.drawImage(k.canvas, 0, 0, N, N); k = main; k.scale(N / S, N / S); for (const P of all) { blob(P); k.fillStyle = 'rgba(166,153,130,.95)'; k.fill(); k.lineWidth = 6; k.strokeStyle = 'rgba(226,214,186,.2)'; k.stroke(); } k.globalCompositeOperation = 'source-atop';
  for (const P of all) for (let i = 0; i < 5 + 3 * P.length; i++) { const [x, z] = P[(Q() * P.length) | 0], [u, v] = P[(Q() * P.length) | 0], t = Q(0, 0.5), X = x + (u - x) * t, Z = z + (v - z) * t, r = Q(6, 34), g = k.createRadialGradient(X, Z, 0, X, Z, r), q = Q() < 0.5 ? '232,222,198' : '96,82,64'; g.addColorStop(0, `rgba(${q},.42)`); g.addColorStop(1, `rgba(${q},0)`); k.fillStyle = g; k.fillRect(X - r, Z - r, 2 * r, 2 * r); }
  for (const P of all) if (P.length > 3) for (let i = 0; i < P.length * 11; i++) { const j = (Q() * P.length) | 0, [x, z] = P[j], [u, v] = P[(j + 2) % P.length]; k.lineWidth = Q(1.5, 9); k.strokeStyle = Q() < 0.55 ? `rgba(240,232,212,${Q(0.1, 0.4)})` : `rgba(74,60,46,${Q(0.14, 0.42)})`; k.beginPath(); k.moveTo(x + Q(-9, 9), z + Q(-9, 9)); k.quadraticCurveTo((x + u) / 2 + Q(-20, 20), (z + v) / 2 + Q(-20, 20), u + Q(-9, 9), v + Q(-9, 9)); k.stroke(); }
  k.globalCompositeOperation = 'destination-out'; for (const P of all) if (P.length > 9) for (let i = 0; i < P.length * 1.1; i++) { const [x, z] = P[(Q() * P.length) | 0], [u, v] = P[(Q() * P.length) | 0], t = Q(0.05, 0.6), a = atan2(v - z, u - x) + Q(-0.5, 0.5); k.fillStyle = `rgba(0,0,0,${Q(0.1, 0.45)})`; k.beginPath(); k.ellipse(x + (u - x) * t, z + (v - z) * t, Q(10, 46), Q(2, 9), a, 0, TAU); k.fill(); }
  const m = lit(stone(k, 2.0, true), 'hall rings'); m.roughness = 0.42; m.color.setRGB(0.95, 0.94, 0.93); m.polygonOffset = true; m.polygonOffsetFactor = -2; const o = new T.Mesh(new T.PlaneGeometry(W, D).rotateX(-PI / 2), m); o.position.set(X0 + W / 2, y + 0.06, Z0 + D / 2); o.receiveShadow = true; o.name = 'runoff'; c.w.g.add(o); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
}

/* ---------- the air ---------- */
// something flat and unlit between four corners (from the top left, clockwise), there only for the painter
function card(c, views, corners, draw, order) {
  const S = 512, k = paint(S); k.clearRect(0, 0, S, S); draw(k, S, rng(round(corners[0][0] * 100) + 7)); const map = new T.CanvasTexture(k.canvas); map.colorSpace = T.SRGBColorSpace; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(corners.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
  const m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), o = new T.Mesh(g, m); o.name = 'card'; o.renderOrder = order; c.w.g.add(o); views.push((on) => { o.visible = on > 0; m.opacity = on; }); c.w.g.addEventListener('removed', () => { map.dispose(); m.dispose(); });
}
// what a picture hung in the sky needs to face the painter: its middle at a pixel, a distance ahead
const hung = (at, o, u, v, Z) => { o.position.set(...at.far(u, v, Z)); o.quaternion.setFromAxisAngle(new T.Vector3(0, 1, 0), -at.yaw).multiply(new T.Quaternion().setFromAxisAngle(X, -at.tilt)); return o; };
function boulder(c, x, y, z, k, seed) {
  const g = new T.BoxGeometry(1.7, 1.9, 1.5, 3, 3, 3).toNonIndexed(), A = g.attributes.position, h = (a, b, d) => { const q = sin(a * 12.9 + b * 78.2 + d * 37.7 + seed * 9.1) * 43758.5; return q - Math.floor(q) - 0.5; };
  for (let i = 0; i < A.count; i++) { const a = A.getX(i), b = A.getY(i), d = A.getZ(i), l = 1 - 0.16 * max(0, (abs(a) + abs(b) + abs(d)) / 0.85 - 1.7) - 0.22 * clamp(-b); A.setXYZ(i, a * l + h(a, b, d) * 0.2, b * l + h(b, d, a) * 0.2, d * l + h(d, a, b) * 0.2); } g.computeVertexNormals();
  c.kit.add(g, [0x14171b, 0x3d4147], { p: [x, y, z], r: [0.2, seed * 7 + 0.4, seed * 0.12], s: k * 1.0, flat: true, tex: ['worn', 2] });
}
// Banks of cloud at painted places, the farthest first: [column, row, width, height, how much, seed, distance, how light]
function clouds(c, at, views, list) {
  const pos = [], uv = [], A = [], B = [], ix = []; for (const [u, v, w, h, a, seed, Z, k] of [...list].sort((p, q) => q[6] - p[6])) { const o = hung(at, new T.Object3D(), u, v, Z), m = at.metre(o.position.x, o.position.z, o.position.y), n = pos.length / 3; o.updateMatrix(); for (const [x, y] of [[0, 1], [1, 1], [1, 0], [0, 0]]) { pos.push(...new T.Vector3((x - 0.5) * w * m, (y - 0.5) * h * m, 0).applyMatrix4(o.matrix).toArray()); uv.push(x, y); A.push(a, seed, k, 0); B.push(w / 900, h / 900); } ix.push(n, n + 2, n + 1, n, n + 3, n + 2); }
  const g = new T.BufferGeometry(); for (const [n, V, k] of [['position', pos, 3], ['uv', uv, 2], ['A', A, 4], ['B', B, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(V, k)); g.setIndex(ix);
  const m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, on: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec4 A; attribute vec2 B; varying vec4 a; varying vec2 u, wh; void main(){ u=uv; a=A; wh=B; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec4 a; varying vec2 u, wh; uniform float t, on; uniform sampler2D N; void main(){ vec2 q=u*wh+a.y;
      float x=texture2D(N,q*.7+vec2(t*.0012,0.)).r, y=texture2D(N,q*1.9+x*.25+vec2(t*.002,0.)).r, z=texture2D(N,q*4.6+y*.2).r, n=x*.5+y*.33+z*.17;
      vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.25,1.,e.x))*(1.-smoothstep(.2,1.,e.y)), d=smoothstep(.36,.62,n+.16*edge-.04+max(0.,a.x-1.)*.3)*edge, up=smoothstep(.02,.2,n-(texture2D(N,(q+vec2(0.,.03))*.7+vec2(t*.0012,0.)).r*.5+texture2D(N,(q+vec2(0.,.03))*1.9+x*.25+vec2(t*.002,0.)).r*.33+z*.17));
      gl_FragColor=vec4((mix(vec3(.10,.125,.16),vec3(.22,.26,.31),smoothstep(.4,.75,y*.6+z*.4+u.y*.2))+vec3(.07,.085,.10)*up)*a.z,min(1.,d*a.x)*on);
      #include <colorspace_fragment>
    }` }), o = new T.Mesh(g, m); o.renderOrder = 7.1; o.name = 'mist'; o.frustumCulled = false; c.w.g.add(o); views.push((on) => { o.visible = on > 0; m.uniforms.on.value = on; }); c.w.g.addEventListener('removed', () => m.dispose());
}
// The banks of cloud and the clear sky between them, as they are painted: 48 by 27 soft patches, with a grain of moving cloud in them
const SKY = 'VGR+SFt5Sl18T2J7S2GEV2qMYHKQZ3eSa3mRbXuRbXySbXySa3uTaHmQYXSKV2uASF5xSWR0TmB4VWl+WmyBWmx/W26HXW+GXW+FYXeJY3mSY3uNcoigd46jcYWccYugyc3if6TAgpusiqe6k6/Dm7XIobrMpb3Pp7/RqMDSpb/Sn7vPlbXLh63FiKW/haa+UnSATVx5T2N9UF9yPVaFWGyPY3WTaXmTbHqSbnuQbnyRb32TbX2VanyTZXiOXHCGTmN5VWF9WWeBWW+BanmLYHKLYnKLZHSQYXiMaoCXcIiiaoOZc5CieY2igZavn7TOi6rEg5WudaO/iqrBlbHFnLbKorvNp77QqcHTqsLUqcHUpL7SmbbMiKjAiKbAiaW/coCYXnKHUm2DgI2ceIWebH2abHyYbn2XcH2TcXuMcH2Qcn+Tb4GccIGabX+WZ3mQXG6GX3KKY3OJg5GcdoOTbH6WbYGXcIWad5CidH+aeZKpeZComLLYhpy2iJy2hp22gZu6jKO4i6nAkq/EmbTIoLnMpb3PqsHSrcTVsMbXsMbYrcXXpL/UjrHOmsjqmbrRg5Wsk6vEi6jMtrzGcoekcoShcoOfcoKcdICWd3l9bHyQfYGObIateImieImfdoiedoidiZCghJy1d4OZdIeefY2gfI2keo2pgJKxhp25iJ3Bhp66hqC5iJy5jafGk7DDp7rXmrDHl7DGmrTIn7jLpLzOqcDRrsTVs8jYt8vaus7dvNDfu9Dgtc3gtNDmss3ge4mlg5Cjn5WfmaO8gZGseYumd4mld4imdoitcYfHk5qek5Wdn5WXjpSkhpSngpWqf5qyd6nFu7bLhpywhJCohJauhJyxiqXAjaO7jKC8lKvEk6vFkavIj6S7kam/iaO7mrHHnbPInbXJoLjLpLvOqb/RrsPUs8fXuczav9Hextbjz93n1+Pt1uPuzuDtytzqg46kiJChkJOjjJasgJGqeo+oeo6oe4+rfpCvgpO2kZutnqKwq6ivmZ+tkJ2vjZ+zjKO5j6rDobDHmq7FobTNkqe/rr7Xpb/inrDOnrXRq7/XoLbPmrHKmK7Fl67Dl67CnbPEoLbIorjKpbvNqL7QrcLTssbWt8rZvs/dxtbi0d7o4enw/v7+/v7+5u713enxhpOoi42ZjJGghZGneo6odpCmepKpf5SthJawipmzk52xmJ+vlJqumaK0l6S2laW5lam+mK7En7PKorjRqMThnLLGnLa+s83+vM/ptc7wwM/jqLzUoLbOnbTKnrTIoLTFo7bApbnIp7vMqb7PrMHSsMTVtcjYus3bwdLfytnk1uLq5+3y/v7+/v7+7/T45+/1hZy6kYN6j5KdhJGnboSoaZOhepaqgpmviJuyj560lqK2n6i5sLXFoqy9nKq8mqq+mq3CnbDHobXMpbzVrsfjv9/+qdTvcp3KZ4ypj6vJoLbQoLbPoLfPoLfPorjNp7rLsb3Iq73Mq77PrMHRr8PUssbWt8rZvM7cw9TgzNrl1+Lr5+3y/v7+/v7+8PT46vH2v9PtqrC/mqS1jZyxgZavfZmtgpuviJ2yjaC0kqO3mKa5nqq8pK/Aoq2/n62/nq7Bnq/EoLLIorXMprrSqr/YrsHcp7LPYYSoYHyhgJu6kKnFmrDKn7jSorvUpLzSqL3RrL7QrL/RrcHSrsPUscXWtMjYuMvavc/dw9Thy9nl1ODp3+jv6vD07PL26fD15u70p77avsngo7DFlaW6jKC2iZ+ziqC0jqK1kqS3lqa5mqm7nqy9oa6/oa/Aoa/BoLDDobHForPIo7XLpbfOprjQprbNoKm8koyKco6ogJ26iKG+mKvEoL3ao8DbpsDZqMDWq8HVrMHUrsPVr8TWssbYtcnZuMvbvM/dwtPgyNfjz93n1+Pr3ujv4erx4evx4evxprnSqbnQoLDFl6m+kqW6j6S4kKW4k6a5lqi6maq7nKy9n62+oa/AorDBorHCorHEorPGo7TIpLXKpbbMpbXNpLPMobHKnr3Yqdb7h6nJd5O1npysptP4pcjnp8TfqcPbq8PYrMPYrsTYsMXYssfZtcnauMvcu87dv9HfxNXiytnl0N7o1eLr2eXu2ubv2+fvobTLoLPJm67Dlqq+lKe7k6e6lai7l6q8mqy9na2+n66/obDAorHBo7HCo7LDo7PFpLTGpLXIpbXKpbXLpLTLo7HLoazIoZ3Dlq/QfJ64cZGulsDhpdH3psnop8bhqcTdq8TbrcTar8XasMbassjatMnbtsvcuc3dvM/ewNLgxNbiytrmz97p0uHr1OPs1ePtnrLIm6/FlqrAlKi8lKi7lai7mKu9nK6/nrDAoLHAorHBo7LBo7LBpLPCpLTEpbTFpbXHpbbIprbKpbXLpbTLo7LLoa7KnarJlKrKg6LDiKfGlrnYoMTkpMXjp8XgqcXeq8XcrcXbr8bbsMfbssjbtMnctcrctsvcuMzcus7dvtHfxdfjytznzt7qz+Dr0ODrnbHHmK3Dj6W6jqS3k6e5lKi5m66/obLCo7TDpbXDpbTCpbTCpbTCpbXDpbXEprbFprbHp7fJp7fKp7fLprbMpLTMorLMn7DMma/Mk67LlbLPm7rXocDdpcPfqMTeqsXdrMXdrsbcr8fcscfcssjcs8nctMnctMnbs8jZssjYtcrZwtbiyNvnyt3py97qzN7roLXLmrDFgZmwgp2tl6m6jKGyobTEqLnIqrrIqrnGqLjEp7bCprbCprbCp7bEp7fFqLjHqLjJqbnLqLnMqLjNprfOpLbOorXOn7TPnLXQnbfToLzXo8DbpsLdqcTdq8XdrcbdrsfdsMfdscjdssjds8nds8ncssjbrsTXp77QobvLxdvlyN3pyN3qyNzqyNzqqr/VrsPXutHhoLLDwtj0v9DptcfZtcTTs8LOsL7JrLvFqbjCp7fBp7fBqLfDqbnFqrrIq7rKq7vMq7vNqrvOqbrPp7nQprnRpLnSo7rTo7vVpL7YpsHaqMPcqsTdrMXdrsber8fesMjessjes8nes8nes8nessjcrcTYm7PGxuDx6P7+zOLuxtzrxdrqxdrqscXbuczj0+L+0+j+nZ6bv9bqwdLiwtDcvsrUtsPLr73Eqbi/p7a+p7e/qLjCqrrFrLzIrb3Lrb3Nrb7Prb7QrL3Rq73Sqb3TqL3Up73Vp7/XqMDZqcLaq8TcrMXdrsber8fesMjescjfssnfs8rftMrgtcvgtszius/mytz2yN73n7/fuNLov9bpwdjpwtjpscTassXasMPVt87cipGQw9ftztvp1t/ny9XbvcjNr7zBp7a6pLS5pba8qLnArLzFrr7JsMDMsMDPscHQsMHSr8DTrsDUrcDVrMDWq8DXq8HYq8LarMTbrcXcrsbdr8fesMjescjfssnfs8rgtMvhtcvhtsziuM7ku9HowNXtvdTts83nuNHovNTpvtXpv9bpr8PYrcHYpbvVjKjPpLTGw9Hh3OTu/v7+3OLjwsvMq7i4nq6unK6wobO3qLm/rr7GssHLtMPOtMTRtMTTtMTUs8TVssPWsMPXr8PXrsPYrsTZrsTbrsXcr8bdsMfdsMjescjfssngs8rgtMvhtcvhtszit83juM/lutDnvNLqu9LquNHoudLou9PpvdTpvdTpsMPYrsLXq7/WqLzVtcTWytXi4ejv/v7+5unpw8nHnqmlip2Xj6OhnK+wqbq+ssLIt8bOucfSucjUucjVt8fWtsfXtcbYtMbYssbZssXascbbscbcscfcscfdscjessjfssnfs8rgtMvhtMvhtczits3jt87kuM/ludDnutHoutHputHoutLou9PovNPpvNPpssTYscTYssTYtMXZvszczdjk4uju/v7+/v7+xMjBgoh/W3hpeZSNlaysr8DDusnOv8zTv83Wv83YvczYvMvZusrZuMnat8jatcjbtMjbs8jcs8jds8jds8jes8nfs8nfs8rgtMvhtcvhtczitszjt83kt87kuM/mudDmutDnutHoutHoutLou9Lou9Pou9PotMXYtMbYtsfYucnawc/dzdfi2+Pp7fDz/v7+zdHBoqZ5fZWCZYd+kq2vwtDSytbaytXcyNTcxdLcwtDcwM7cvc3cu8zcucvcuMrct8nctcndtcndtMnetMnftMrftMrgtMvgtcvhtczitszits3jt83kuM7luM/ludDmudDnutHoutHoutHoutLou9Lou9LotcbYtsfYuMjYu8rZwM7byNTf0tvj3OLm4OXj0djLwc27rK+jcIV8ibK//v7+4+ns1+Dl0Nviy9fgx9TfxNLewdDevs7dvM3duszduMvdt8vetsretsrftcrftcvgtcvgtcvhtczhtszits3jt83jt87kuM7luM/mudDmudDnudHnutHoutHoutLoutLou9LotsfXtsfXuMjYusrYvczZws/aydTd0Nnf193e1dvNuszMoLCok8DB/v7+/v7+7PDz4Ofr1+Dn0Nvky9fix9TgxNLfwNDfvs7evM3euszeuczfuMvft8vftsvgtsvgtsvhtszhtszitszit83jt83kt87kuM7luM/mudDmudDnudDnutHoutHoutHoutLoutLotsfXtsfXt8jXuMjWucnWusnVwMvWxtHb1tzqvMvTgaO3uO7s/v7+/v7+/v7+8PP15evv3OTq1N7nz9rkytfixtThwtLgwNDfvc7fu83fus3fuczfuMzgt8zgt8zgt8zhtszhtszit83jt83jt87kuM7kuM/luM/mudDmudDnudDnutHnutHoutHoutHoutLotsfWtsfWtsfWtsfVtMbTrcHOtb/MssPNs8bWxdPd0Nzk/v7+/v7+/v7+/v7+8vX35+3x3ubs1+Do0dzmzNjjx9XixNPhwdHgvs/gvM7gu83guc3guMzguMzgt8zht8zht8zit83it83jt83jt87kuM7kuM/luM/mudDmudDnudDnudHnutHoutHoutHoutHotsfWtsfWtsfVtcbVs8bTscXSs8jVtMTUucrb1N7n/v7+/v7+/v7+/v7+/v7+8/X36e7y4Oft2OHp0t3mzNnkyNbixNPhwdHgv9Dgvc7gu87gus3guc3guMzgt8zht8zht8zit83it83jt83jt87kuM7luM/luM/mudDmudDnudDnudHnutHoutHoutHoutHo';
function heaven(c, at, views) {
  const tex = firmament(c), off = 190, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, S: { value: tex }, on: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform float on; uniform sampler2D N; uniform sampler2D S; void main(){ vec2 q=(u*1.4-.2)*vec2(1.8,1.); vec2 w=vec2(t*.0009,0.);
      float a=texture2D(N,q*.8+w).r, b=texture2D(N,q*2.1+a*.3+w*2.).r, d=texture2D(N,q*5.3+b*.25).r, n=a*.45+b*.35+d*.2;
      vec3 s=texture2D(S,u*1.4-.2+(vec2(b,a)-.5)*.03).rgb*.5; float l=dot(s,vec3(.3,.5,.2)), lo=smoothstep(.12,.26,l);
      s=pow(s,vec3(2.2))*(1.+(n-.5)*mix(.3,.95,lo)); vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.72,1.,e.x))*(1.-smoothstep(.72,1.,e.y));
      gl_FragColor=vec4(s,edge*on);
      #include <colorspace_fragment>
    }` });
  const p = hung(at, new T.Mesh(), 1288, 724.5, off), k = at.metre(p.position.x, p.position.z, p.position.y); p.geometry = new T.PlaneGeometry(2576 * 1.4 * k, 1449 * 1.4 * k); p.material = m; p.renderOrder = 6.4; p.name = 'heaven'; c.w.g.add(p);
  // the stars, as many as are painted, and the river of them over the shrine
  const Q = rng(4242), pos = [], col = []; for (let i = 0; i < 1050; i++) { const river = i > 420, t = Q(-0.1, 1.1), u = river ? 1560 + t * 260 + (Q() + Q() + Q() - 1.5) * 90 : Q(2576), v = river ? 220 - t * 230 + (Q() + Q() - 1) * 60 : 430 * Q() ** 1.3, b = (Q() ** 7 * (river ? 0.14 : 0.8) + (river ? 0.02 : 0.06)) * clamp((river ? 330 : 470) / 200 - v / 200); if (b < 0.02) continue; pos.push(...at.far(u, v, off - 3)); const r = river && Q() < 0.4; col.push(b * (r ? 1.25 : 1), b * (r ? 0.8 : 1), b * 1.06); }
  for (const [u, v] of [[1127, 80], [1123, 137], [1190, 176], [1690, 139], [1692, 92]]) for (let i = 0; i < 4; i++) { pos.push(...at.far(u + i * 0.7, v + i * 0.9, off - 3)); col.push(1.1, 0.4, 0.12); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const sm = new T.PointsMaterial({ size: 0.17, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), P = new T.Points(g, sm); P.renderOrder = 6.5; c.w.g.add(P);
  views.push((on) => { m.uniforms.on.value = on; sm.opacity = on; p.visible = P.visible = on > 0; }); c.w.g.addEventListener('removed', () => { g.dispose(); sm.dispose(); m.dispose(); });
}
