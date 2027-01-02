// The Last Taper, built on its plan (plans/03-thousand-lamps/the-last-taper): the choir that went out, two ways round it, the cold transept, and
// the round choir at the edge of the drop where one candle still burns. Places are metres in the world, from the plan.
import { lampFloor } from './roundel.js';
import { spill } from './spill.js';
import { CASTER, T, TAU } from '../gfx.js';
import { wicks } from '../firelight.js';
import { halos } from '../gothic.js';
import { arch, broken, jambs, pier, rib, tracery, wall, within } from './gothic.js';
import { H, SIDES } from './mason.js';
import { boulder, turned } from './stone.js';
import { bank, crown, links } from './wax.js';
import { cloud, mist, wisp } from './air.js';
import { age, border, hole, runner } from './ground.js';
import { bell, column, islet, lying } from './ruins.js';
import { cluster, moved, parapet, waxed } from './tithe-court.js';
import { arches, chests, crumble, put, rubble, shelf, storeys } from './tithe-rooms.js';
import { craft } from './craft.js';
import { cast, yard } from './yard.js';
import { saint } from './saint.js';
import { blaze } from './waxworks/molten.js';
import { altar, candle, climb, course, drift, pour, stream } from './taper.js';
import { apronOf, braced, brazier, chord, coil, compass, dead, drier, flyer, inlay, jar, minster, niche, nicheHole, oilLamp, prop, rack, ring, spire, stall, vat, vaultBay, web, windlass } from './choir-kit.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt } = Math;
const COLD = [0.5, 0.54, 0.61], north = (e) => e.n[1] < -0.85, south = (e) => e.n[1] > 0.85, west = (e) => e.n[0] < -0.85, east = (e) => e.n[0] > 0.85;
const zone = (c, id) => c.lay.items.get(id), Z0 = -297.6, FLOOR = 7;

export const look = { 'pilgrims-porch': 'dim', 'extinguished-choir': 'pale', 'fallen-ambulatory': 'pale', 'buttress-pier': 'pale', 'snuffed-transept': 'pale', 'broken-pinnacle': 'pale', 'kept-wick': 'warm', 'chandlers-loft': 'dim', 'saints-cloister': 'cool' };
// The first picture: level, seven metres over the floor and far out past the balustrade, with its lens shifted (js/lookout.js)
const TALL = 1449, yh = 600, f = 1960; // the height of the picture, where its horizon lies, and its focal length, all in dots
export function view(lay) {
  const choir = lay.at('last-taper'); choir.enter = [2.4, 12.5]; lay.start = lay.P.indexOf(choir);
  for (const [id, yaw, pitch, radius] of [['pilgrims-porch', 0, 0.3, 22], ['extinguished-choir', 0.5, 0.3, 26], ['chandlers-loft', -0.3, 0.4, 24], ['kept-wick', 0, 0.45, 18], ['fallen-ambulatory', 0.4, 0.35, 26], ['buttress-pier', 0.4, 0.4, 24], ['snuffed-transept', 0, 0.5, 30], ['saints-cloister', 0, 0.4, 24], ['broken-pinnacle', -0.5, 0.35, 22], ['sky-overlook', 0.3, 0.35, 20], ['winding-threshold', 0, 0.4, 20]]) lay.at(id).focus = { yaw, pitch, radius };
  // he goes up the steps round the candle
  const flat = lay.ground; lay.ground = (x, z) => { const y = flat(x, z), d = hypot(x - choir.x, z - choir.z); return d < 7 ? y + climb(d) : y; };
  return { room: lay.start, pitch: 0.4, radius: 24, tone: { expo: 1.06 }, shot: { yaw: 0, eye: { x: 0, y: FLOOR + 7.4, z: Z0 + 41.5 }, fov: (Math.atan(TALL / 2 / f) * 360) / PI, shift: 1 - (2 * yh) / TALL } };
}

/* ---------- what several rooms share ---------- */
const plain = (c, S, X, e, more) => parapet(c, S, X, e, { tone: COLD, down: 3.4, wax: null, ...more });
const cold = (every = 7, more = {}) => ({ every, burn: false, ...more });
// a wall of which only the foot is left, for the sides where the camera stands
function stump(c, S, X, e, { y = e.y, lo = 0.5, hi = 1.7, seed = 1, tone = 0.5, every = 7, down = 5, cold: wax = 0.6 } = {}) {
  c.sole(S, e, 2.2, { y, down, more: 1.2 }); c.crag(S, e, y - 0.6, 1); border(S, e, { y, tone: 0.56 }); if (e.L < 0.8) return; const top = broken(lo, hi, seed, 1.9); wall(S, e, { y, v: 0.45, d: 0.9, tone, top: (u) => y + top(u), from: -e.L / 2 - 0.4 * (e.miter?.[0] ?? 0), to: e.L / 2 + 0.4 * (e.miter?.[1] ?? 0) });
  const n = max(1, round(e.L / every)); for (let i = 0; i <= n; i++) { const [x, z] = e.at((i / n - 0.5) * (e.L - 0.2), 0.42); if (c.once(x, z, 2)) pier(S, x, z, { y, h: i % 2 ? hi : hi + 0.8, r: 0.62, yaw: e.yaw, tone: tone * 1.15, snapped: true, capital: false }); }
  for (let u = -e.L / 2 + 1.2; u < e.L / 2 - 1; u += X.R(2.2, 5)) if (X.R() < wax) dead(c, X, ...e.at(u, -0.7), y, { n: 2 + (X.R(4) | 0), size: 0.95 });
}
// a wall that still stands: an arcade with a wall behind it
function intact(c, S, X, e, { y = e.y, h1 = 6.6, h2 = 2, bay = 6, tone = 0.5, top, seed = 1, ...more } = {}) {
  const T0 = top ?? ((f) => (u) => y + h1 + h2 + f(u))(broken(-0.8, 1.2, seed)); c.crag(S, e, y - 1, 1.1); c.sole(S, e, 3.3, { y, down: 5, more: 1.4 }); storeys(c, S, X, e, { y, bay, h1, h2, v: 1.3, r: 0.62, tone, foot: true, rails: false, upper: () => 'blank', burn: false, wax: 0.7, top: T0, ...more });
  wall(S, e, { y, v: 2.45, d: 0.8, tone: tone * 0.72, top: (u) => T0(u) - 0.6, from: -e.L / 2 - 1, to: e.L / 2 + 1 }); border(S, e, { y, tone: 0.56 });
}
const graves = (c, y, L) => { for (const [x, z, yaw = 0, n] of L) c.mark('ledger', x, z, 2.1, { yaw: yaw + c.R(-0.03, 0.03), y, ...(n !== undefined && { n }) }); };
const embers = (c, X, L, y) => { for (const [x, z, n = 4, k = 1] of L) cluster(c, X, x, z, y, { n, size: k }); };
const ashes = (c, X, L, y) => { for (const [x, z, n = 4, k = 1, smoke = 0] of L) dead(c, X, x, z, y, { n, size: k, smoke }); };
// Candles that were set down together and have run into one low mound: the tall ones in the middle. lit: how many of them still burn
function heap(c, X, L, y) {
  for (const [x, z, n = 9, k = 1, lit = 0.5, smoke = 0] of L) { const R = X.R, a0 = R(TAU), put = []; bank(X, x, y - 0.02, z, 2.5 * k, 1.9 * k, 0.2 * k, 0, { yaw: a0 }); c.spill(x, z, 1.1 * k, y - c.base);
    for (let t = 0; t < n * 9 && put.length < n; t++) { const i = put.length, f = sqrt((i + 0.3) / n), a = R(TAU), d = 0.92 * k * f, r_ = (i < n * 0.3 ? R(0.14, 0.2) : R(0.085, 0.13)) * k, p = [x + cos(a0) * sin(a) * d + sin(a0) * cos(a) * d * 0.75, z - sin(a0) * sin(a) * d + cos(a0) * cos(a) * d * 0.75, r_]; if (put.some((q) => hypot(q[0] - p[0], q[1] - p[1]) < q[2] + r_ + 0.02)) continue; put.push(p); X.candle(p[0], y + 0.16 * k * (1 - f * f), p[1], r_, (i < n * 0.3 ? R(0.8, 1.35) : R(0.25, 0.7)) * k, { burn: (i * 0.618 + 0.3) % 1 < lit, on: 'wax' }); }
    if (lit) { c.w.lamps.push([x, y + 1.3, z + 0.3, 0.6 * k, y, 0xffc088, 6]); spill(c.w, x, y, z, 3.4 * k, { power: 0.26 }); } if (smoke) wisp(c, x + 0.3, y + 2.6, z, 3.2, 5.4, 0.3, 0.1); }
}
// Moonlight that comes in over a broken wall, as a shaft in the dust. a: where it enters, b: the middle of where it falls, r: how wide
let moon; function shaft(c, a, b, r) {
  if (c.w.fit) return; moon ??= new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, blending: T.AdditiveBlending, userData: { keep: true }, vertexShader: 'varying vec3 n, e; varying float t; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); e=normalize(-p.xyz); t=uv.y; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec3 n, e; varying float t; void main(){ float k=pow(abs(dot(normalize(n),normalize(e))),2.2)*smoothstep(0.,.22,t)*(1.-smoothstep(.72,1.,t)*.9); gl_FragColor=vec4(vec3(.36,.49,.78)*k*.085,1.); }' });
  const A = new T.Vector3(...a), B = new T.Vector3(...b), g = new T.CylinderGeometry(r * 0.5, r, A.distanceTo(B), 28, 1, true), m = new T.Mesh(g, moon); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), A.clone().sub(B).normalize()); m.renderOrder = 5; m.name = 'mist'; c.w.g.add(m);
}
// what hangs over the heads is only there from below: from above one looks past it, and only its shadow stays
const overhead = (c, id, y) => c.watching.push(({ cam }) => { const layer = cam.position.y > y ? CASTER : 0; for (const m of c.made[id] ?? []) m.layers.set(layer); });

/* ---------- the porch ---------- */
function porch(c, p, B) {
  const { S, X } = c.area('porch'), y = 0; for (const e of c.edges(p.id)) {
    if (west(e) || (e.n[0] < -0.5 && e.n[1] < -0.5)) { c.crag(S, e, y - 0.6, 1); storeys(c, S, X, e, { bay: 9, h1: 7.6, h2: 3.4, v: 1.1, r: 0.72, tone: 0.5, top: ((q) => (u) => y + (west(e) ? 10 : 6.4) + q(u))(broken(-2.2, 1, 5)), upper: () => 'blank', burn: false }); border(S, e, { y, tone: 0.5 }); if (west(e)) { const [m, n] = e.at(0, 1.5); S.block(m, y + 0.35, n, 1.7, 0.7, 1.5, e.yaw, 0.56, { b: 0.06 }); saint(S, m, y + 0.69, n, e.yaw, { k: 1.1, pose: 'bowl', tone: 1 }); } continue; }
    if (e.n[1] < -0.5) { stump(c, S, X, e, { lo: 1.4, hi: 3.6, seed: 9 }); continue; } border(S, e, { y, tone: 0.5 }); plain(c, S, X, e, { wax: cold(5) });
  }
  const b = zone(c, 'porch-brazier'), d = zone(c, 'porch-dead-candles'); brazier(c, B, b.x, b.y, y, { k: 0.86, yaw: 0.4 }); embers(c, X, [[-9.8, -1.2, 4, 0.9]], y);
  stall(c, S, X, c.edge([d.x + 0.5, d.y - 4], [d.x + 0.5, d.y + 4], [-1, 0], { y }), { y, high: 1.7 }); // the benches, and what is left of everybody's candles
  runner(S, [0, 11], [0, -10.8], 4.6, y, { tone: 0.52 }); graves(c, y, [[-4.6, 4.2], [4.8, 4], [-4.6, -5.4, 0, 1], [4.9, -5.2]]); ashes(c, X, [[7.8, -5.6, 5, 1.1, 1], [-3.8, 9.6, 4], [5.2, 9.8, 4], [-6.6, 6.4, 5], [7.4, 7.2, 5, 1, 0.8]], y); rubble(S, -6.8, 7.8, 2, 1.4, 0.7, y, { n: 6, tone: 0.5 });
  for (const s of SIDES) { S.block(s * 6.4, -3.6, -12.2, 2.8, 7.1, 2.8, 0, 0.36, { b: 0.1 }); pier(S, s * 6.4, -12.2, { y: -0.05, h: s < 0 ? 7 : 3.6, r: 0.8, tone: 0.56, snapped: true, capital: false }); } hole(c, S, 5.4, -1, 1.1, y, { tone: 0.5 }); age(c, p, { each: 45 }); c.rock(S, 0, 0, 12, y - 4.4, 11, 1.2);
}

/* ---------- the choir that went out ---------- */
const ROW = -12.5, LINES = [-43.2, -52, -60.8, -69.6];
function choir(c, p, B) {
  const { S, X } = c.area('choir'), y = 0, R = S.R, HIGH = 10;
  for (const e of c.edges(p.id)) {
    if (west(e)) { c.crag(S, e, y - 0.6, 1.1); c.sole(S, e, 3.6, { y, down: 5, more: 1.6 }); storeys(c, S, X, e, { bay: 8.8, h1: HIGH, h2: 7.6, v: 1.2, r: 0.9, deep: 1.6, tone: 0.52, burn: false, rails: false, top: ((q) => (u) => y + 16.4 + q(u))(broken(-1.6, 1.4, 21)), upper: () => 'window', seed: 2 }); border(S, e, { y, tone: 0.5 });
      for (const u of [-4.4, 4.4]) { const o = { u, y: y + 2.6, w: 3.6, spring: 3, q: 0.86, v: 2.7 }, open = within(3.6, 5.6, 0.86, 0.3); wall(S, e, { y, from: u - 4.4, to: u + 4.4, v: 2.7, d: 0.8, tone: 0.4, top: y + 9.8, hole: (a, q) => q > y + 2.6 && open(a - u, q - y) }); arch(S, e, { ...o, orders: 1, t: 0.3, deep: 0.9, tone: 0.56 }); jambs(S, e, { ...o, orders: 1, t: 0.3, deep: 0.9, tone: 0.54 }); tracery(S, e, { ...o, foot: 0, tone: 0.62, bar: 0.18 }); stall(c, S, X, e, { from: u - 3.1, to: u + 3.1, v: 0.35, high: 2.1, tone: 0.5 }); } continue; }
    if (north(e)) { c.crag(S, e, y - 0.6, 1.1); storeys(c, S, X, e, { bay: 5.45, h1: 8.6, h2: 8.4, v: 1.3, r: 0.78, tone: 0.5, burn: false, top: ((q) => (u) => { const x = e.at(u)[0]; return y + (x < -5 ? 16 : x < 1 ? 12.4 : 9.4 - max(0, x - 1) * 0.35) + q(u); })(broken(-1.8, 1.8, 23)), upper: (i, n) => (i % 2 ? 'open' : 'window'), seed: 5 }); border(S, e, { y, tone: 0.5 }); continue; }
    if (e.n[0] < -0.5 && e.n[1] < 0) { stump(c, S, X, e, { lo: 6, hi: 9, seed: 3, every: 9 }); continue; }
    if (e.n[0] > 0.3 && e.n[1] < -0.3) { stump(c, S, X, e, { lo: 1.2, hi: 5.4, seed: 7 }); continue; }
    if (east(e)) { // the side that fell into the clouds
      crumble(c, S, e, { tone: 0.56, much: 1.5 }); S.under(e, { y: y - 1.8, v: -0.2, down: 2.4, tone: 0.4, h: 0.86, w: 1.6 }); c.crag(S, e, y - 0.9, 1.1); for (const [u, h] of [[-4.6, 13.4], [4.2, 9.6]]) { const [x, z] = e.at(u, -0.9); pier(S, x, z, { y, h, r: 0.95, yaw: e.yaw, tone: 0.56, snapped: true, capital: false }); wall(S, c.part(e, u - 2.6, u + 2.4), { y, v: -0.6, d: 1.5, tone: 0.5, top: ((q) => (a) => y + max(0.6, h * 0.8 - abs(a) * 4.2 + q(a)))(broken(-0.8, 0.8, u + 30, 1.1)) }); c.solid(...e.at(u - 0.1, -0.6), 2.6, 1.1, e.yaw, { y, h: 4 }); rubble(S, x - 1.9, z + 2.2, 2.6, 2, 0.9, y, { n: 8, tone: 0.56 }); const g = e.at(u, 10.6); spire(S, g[0], g[1], { y0: -16, top: h - 3, w: 2.3, yaw: e.yaw, tone: 0.46 }); flyer(S, [g[0] - 1, h - 4.4, g[1]], [x + 0.7, h - 1.6, z], { w: 1, tone: 0.5 }); c.rock(S, g[0], g[1], 5, -13, 31 + round(u), 1.3); }
      wall(S, c.part(e, -1.6, 1.4), { y, v: 0.1, d: 0.9, tone: 0.5, top: ((q) => (u) => y + q(u))(broken(0.3, 1.5, 28, 1.1)) }); continue;
    }
    stump(c, S, X, e, { seed: round(e.x) + 40 });
  }
  // The arcade between the choir and its aisle, with a bench in the first of its arches. Both sides of it are seen
  const row = c.edge([ROW, LINES[0]], [ROW, LINES[3]], [1, 0], { y, room: p }), low = broken(-2, 1.6, 33), at = (u) => row.at(u)[1];
  storeys(c, S, X, row, { bay: 8.8, h1: HIGH, h2: 8.4, v: 0, r: 1.0, deep: 1.7, tone: 0.56, foot: false, rails: false, burn: false, wax: 0.9, top: (u) => y + 20.6 - max(0, -57 - at(u)) * 0.75 + low(u) * 0.5, upper: () => 'open', seed: 4 }); stall(c, S, X, c.edge([ROW, LINES[1] + 1.35], [ROW, LINES[0] - 1.35], [1, 0], { y }), { y, high: 2.0, both: true, tone: 0.54 });
  for (const z of LINES.slice(0, 3)) { const x = ROW + 1.5; S.part('corbel', () => { S.add(turned([[0.1, -1.1], [0.3, -0.9], [0.26, -0.6], [0.52, -0.2], [0.62, 0], [0, 0]], 8), [x - 0.1, 4.5, z], { tone: 0.62 }); for (const q of SIDES) S.block(x - 0.05, 8.35, z + q * 0.36, 1.1, 0.2, 0.95, 0, 0.66, { pitch: q * 0.85, b: 0.04 }); S.block(x - 0.3, 7.95, z, 0.9, 0.3, 1.2, 0, 0.6); S.add(turned([[0.3, 0], [0.1, 0.8], [0.14, 0.9], [0, 1.2]], 4), [x - 0.1, 8.6, z], { tone: 0.66 }); }); if (z !== LINES[1]) saint(S, x + 0.02, 4.49, z, H, { k: 0.86, pose: z === LINES[0] ? 'pray' : 'broken', tone: 1 }); }
  { const V = c.area('choir vault').S, BB = (i) => [[-26.8, LINES[i]], [ROW, LINES[i]], [ROW, LINES[i + 1]], [-26.8, LINES[i + 1]]]; for (const i of [0, 1]) vaultBay(V, BB(i), HIGH, 6.6, { outer: [true, false, i === 1, false], gone: (a, b) => i === 0 && hypot(a - 0.72, (b - 0.3) * 0.6) < 0.14 + 0.03 * sin(a * 40 + b * 30), tone: 0.6 }); overhead(c, 'choir vault', HIGH + 3); for (const [z, k] of [[LINES[0], 0.018], [LINES[1], 0.026], [LINES[2], 0.02], [LINES[3], 0.015]]) rib(S, [ROW, HIGH, z], [24, HIGH, z], { peak: 25, to: k, n: 34, stub: true, w: 0.7, d: 0.8, tone: 0.56 }); }
  for (const [z, l] of [[-46.6, 3.4], [-57.6, 4.4], [-64.4, 2.8]]) links(S, [ROW + 0.1, 9.5 - l, z + 0.02], [ROW + 0.1, 9.5, z], 0, 0.3, [0.2, 0.17, 0.14]);
  // the moon comes through the windows of the aisle, and the far end of it is lost in haze
  for (const [x, z, k] of [[-20, -47.6, 2.2], [-20, -56.4, 2.6], [-19.6, -65, 2.8], [3, -52, 1.6]]) c.w.lamps.push([x, y + 5, z, k, y, 0x7d93bf, 14]); mist(c, -19.4, y + 5, -71.6, 15, 12, 0x7888a4, 0.15);
  // the one fire, and everything that has gone out round it
  const b = zone(c, 'choir-west-brazier'); brazier(c, B, b.x, b.y, y, { yaw: 0.2 }); embers(c, X, [[-7.6, -47.4, 3], [-10.4, -51.2, 3, 0.9], [-24.2, -48.4, 3, 0.9], [-24, -58.4, 3, 0.9], [-15.2, -67.8, 4, 0.9]], y); const w = zone(c, 'choir-cold-wax'); drift(B, w.x, y, w.y, 2.2, 1.2, { yaw: 0.44, seed: 4 }); stream(B, [[w.x + 1.4, w.y - 0.4], [w.x + 4, w.y - 2], [w.x + 7, w.y - 1.4], [w.x + 10.6, w.y - 3]], y, { wide: 0.5, seed: 3 }); stream(B, [[w.x - 1.4, w.y + 0.6], [w.x - 2.6, w.y + 2.4], [w.x - 2.2, w.y + 4.4]], y, { wide: 0.42, seed: 6 });
  // they stand in heaps, each in its own wax, and half of those still burn
  heap(c, X, [[-9.6, -45.2, 11, 1.15, 0.6, 1], [-9.8, -57, 10, 1.1, 0], [-3.6, -69.4, 12, 1.2, 0.6], [7.2, -69, 9, 1, 0], [17.6, -47.4, 10, 1.1, 0.5], [18.6, -58.8, 8, 1, 0, 1], [-22.8, -46.4, 9, 1, 0.5], [-14.8, -65, 8, 1, 0], [10, -37.8, 9, 1.05, 0.5], [-6.4, -37.8, 8, 1, 0], [w.x - 2.6, w.y + 1.6, 7, 0.8, 0.45, 1], [w.x + 1.9, w.y - 1.9, 6, 0.75, 0.6]], y);
  c.mark('rose', 2.4, -53.6, 12, { y, yaw: 0 }); runner(S, [0, -35.6], [0, -46.6], 5, y, { tone: 0.54 }); runner(S, [2.4, -60.4], [2.4, -71.4], 5, y, { tone: 0.54 }); graves(c, y, [[-6.4, -44], [-6.4, -62.6, 0, 2], [10.6, -44.2], [14, -44.2, 0, 1], [10.8, -64], [-18.4, -48.2, H], [-18.8, -59.6, H, 3]]);
  column(c, S, 13.6, -40.6, 2.3, y, { n: 4, r: 0.78, tone: 0.56 }); rubble(S, 16.8, -50.4, 2, 2.6, 0.7, y, { n: 7, tone: 0.6 }); rubble(S, 19.6, -61.8, 3.4, 2.4, 1.2, y, { n: 11, tone: 0.56 }); rubble(S, -16.6, -39.6, 2.6, 1.8, 0.9, y, { n: 7, tone: 0.56 }); rubble(S, 8.6, -69.8, 3.4, 1.8, 1, y, { n: 8, tone: 0.56 });
  hole(c, S, 15.4, -56.4, 1.7, y, { tone: 0.56 }); put(c, 'hallAltar', 1, -70.6, 0, 1, y); put(c, 'hallTitheRackUnlit', -14.8, -41.4, -0.7, 1, y); for (const [x, z] of [[-8.8, -56.4], [-23.6, -58]]) put(c, 'hallWorksTree', x, z, H, 1, y); void R;
  age(c, p, { each: 70 }); c.rock(S, 0, -53, 22, y - 5, 21, 0.9); c.rock(S, -14, -56, 15, y - 5, 22, 1.1); c.rock(S, 13, -55, 13, y - 6, 23, 1.2);
}

/* ---------- the loft ---------- */
function lancets(c, S, X, e, { y = e.y, h = 6.4, seed = 1, tone = 0.5, every = 4.6 } = {}) {
  c.sole(S, e, 1.7, { y, down: 5 }); c.crag(S, e, y - 0.8, 1); border(S, e, { y, tone: 0.5 }); const n = max(1, round(e.L / every)), U = Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * e.L), o = { y: y + 1.7, w: 1.2, spring: 2.1, q: 0.9, v: 0.75 }, f = within(1.2, 3.8, 0.9, 0.3), top = broken(-1.8, 1.4, seed);
  wall(S, e, { y, v: 0.75, d: 1.1, tone, from: -e.L / 2 - 0.7 * (e.miter?.[0] ?? 0), to: e.L / 2 + 0.7 * (e.miter?.[1] ?? 0), top: (u) => y + h + top(u), hole: (u, q) => q > y + 1.7 && U.some((a) => f(u - a, q - y)) }); for (const u of U) { arch(S, e, { ...o, u, orders: 1, t: 0.28, deep: 1.25, tone: tone * 1.15 }); jambs(S, e, { ...o, u, orders: 1, t: 0.28, deep: 1.25, tone: tone * 1.1 }); S.block(...((q) => [q[0], y + 1.62, q[1]])(e.at(u, 0.72)), 1.5, 0.2, 1.36, e.yaw, tone * 1.2, { b: 0.04 }); shelf(c, X, e, u, 0.5, y + 1.72, 1.1, { n: 2, size: 0.8, drip: 0.5, burn: false }); }
}
function loft(c, p, B) {
  const { S, X } = c.area('loft'), y = 4, V = X.R;
  for (const e of c.edges(p.id)) {
    if (south(e)) { stump(c, S, X, e, { lo: 0.6, hi: 1.4, seed: 51 }); continue; }
    if (e.n[0] > 0.5) { lancets(c, S, X, e, { seed: round(-e.z), h: e.z > -100 ? 4.4 : 6 }); continue; }
    if (e.x < -68 && e.z < -122) { c.crag(S, e, y - 1, 1); c.sole(S, e, 2, { y, down: 5, more: 1 }); continue; } // the screen stands in front of this one
    intact(c, S, X, e, { h1: e.n[1] < -0.8 ? 7.4 : 6.6, h2: 2.2, bay: 5.4, seed: round(-e.z) + 3 });
  }
  // the screen: saints in blind arches, and one of them stands a little to one side
  const s = c.edge([-67.4, -123.4], [-67.4, -151.6], [1, 0], { y, room: p }), N = 7, w = s.L / N, D = zone(c, 'reliquary-secret-door'), at = (z) => (z - s.z) * s.t[1], hid = at(D.y); wall(S, s, { y, v: 0.5, d: 0.7, tone: 0.44, top: ((q) => (u) => y + 7.2 + q(u))(broken(-0.3, 0.7, 61)), hole: (u, q) => abs(u - hid) < 1.9 && q < y + 5.2 }); S.block(...((q) => [q[0], y + 5.4, q[1]])(s.at(hid, 0.5)), 4.8, 0.6, 0.76, s.yaw, 0.46);
  for (const [h, t, d] of [[0, 0.5, 0.9], [6.1, 0.3, 0.9], [6.4, 0.2, 1.2]]) for (const g of h ? [s] : [c.part(s, -s.L / 2, hid - 1.95), c.part(s, hid + 1.95, s.L / 2)]) S.along(g, 0, y + h, t, d, { tone: 0.56, piece: 1.6 });
  const bay = (Q, u, who, put_) => { const o = { u, y, w: 2.5, spring: 3.5, q: 0.8, v: 0 }; arch(Q, s, { ...o, orders: 1, t: 0.28, deep: 0.5, tone: 0.62 }); jambs(Q, s, { ...o, orders: 1, t: 0.28, deep: 0.5, tone: 0.6 }); const [x, z] = s.at(u, -0.1); Q.block(x, y + 0.75, z, 1.4, 0.5, 0.9, s.yaw, 0.6); if (who) put_(x, z); };
  for (let i = 0; i < N; i++) { const u = -s.L / 2 + (i + 0.5) * w; if (abs(u - hid) < 2.6) continue; bay(S, u, true, (x, z) => { if (i % 3 === 1) c.put('hallSoulCherub', x, z, s.yaw, 1.5, y + 1.0 - c.base); else saint(S, x, y + 0.99, z, s.yaw, { k: 0.92, pose: i ? 'bowl' : 'pray', tone: 1 }); }); if (i % 2) shelf(c, X, s, u, -0.42, y + 1.0, 1.2, { n: 3, size: 0.8, drip: 0.5, burn: false }); }
  secret(c, S, X, s, hid, y); c.lay.block([[-67.9, -151.6], [-67.9, D.y - 1.95], [-66.8, D.y - 1.95], [-66.8, -151.6]]); c.lay.block([[-67.9, D.y + 1.95], [-67.9, -123.4], [-66.8, -123.4], [-66.8, D.y + 1.95]]);
  // the stores: racks down the west side, and everything that a chandler needs. None of it burns
  for (const e of c.edges(p.id)) if (e.n[0] < -0.8 && e.L > 7) for (let u = -e.L / 2 + 2; u < e.L / 2 - 1; u += 6.4) prop(S, e, u, e.x < -68 ? 1.6 : 2.7, { y, h: 6.4 }); const q = zone(c, 'loft-shelves'); for (let i = 0; i < 6; i++) rack(c, B, q.x + 0.25, q.y - q.h / 2 + 1.7 + i * 3.32, y, H, { w: 3.1, full: i === 2 ? 0.55 : 0.92 }); for (const [x, z, a] of [[-42.8, -106.6, -H + 0.1], [-43.4, -121.8, -H + 0.25], [-57.4, -150.2, 0.05], [-60.6, -106.4, 0], [-60.6, -107.5, PI], [-59.2, -115.8, 0.04], [-41.2, -110.2, -H + 0.08], [-42.4, -115.4, -H + 0.12]]) rack(c, B, x, z, y, a, { full: 0.7 });
  for (const [k, x, z, a, m] of [['hallTable', -53.4, -107.4, 0.2, 1], ['hallDip', -48.6, -99.6, 1.2, 1], ['hallMould', -53.8, -119.8, 0.4, 1], ['hallTub', -43.6, -128.6, 0.3, 0.9], ['hallBarrel', -43.4, -136.4, 0.2, 1], ['hallBarrel', -43.6, -137.9, 1, 1], ['hallTitheRackUnlit', -53.4, -133.8, 0.1, 1], ['hallTitheRackUnlit', -53.6, -140.2, 0.1, 1], ['hallLantern', -62.4, -103.4, 0, 1], ['hallLantern', -44.4, -119.8, 0, 1], ['hallLantern', -49.4, -145, 0, 1], ['hallLantern', -61.8, -132.4, 0, 1], ['hallWorksTree', -63.4, -118.6, 0.4, 1]]) if (k !== 'hallTub' || c.has(k)) put(c, k, x, z, a, m, y);
  for (const [x, z, r, n] of [[-51, -109.8, 0.45, 4], [-50, -110.4, 0.4, 2], [-57.8, -119.4, 0.45, 5], [-44, -124.6, 0.42, 4], [-61.8, -100.6, 0.45, 6], [-55.4, -148.6, 0.42, 3], [-60.6, -149.2, 0.45, 5]]) { coil(B, x, y, z, { r, n, tone: V(0.9, 1.4) }); c.solid(x, z, 0.5, 0.5, 0, { y, h: 0.9 }); }
  for (const [x, z, a] of [[-60.2, -120.8, 0.05], [-60.4, -123.2, 0], [-60.3, -125.6, -0.03], [-60.2, -145.6, -0.06], [-45.4, -101.2, 0.5]]) drier(c, B, x, z, y, a); vat(c, S, B, -46.4, -126.4, y, 0.3); embers(c, X, [[-48.4, -127.4, 3, 0.8], [-65.6, -118.9, 3, 0.8], [-64.8, -99.2, 3, 0.8], [-62, -110.6, 3, 0.8]], y);
  bundles(c, B, [[-52.2, -103.8, 0.3], [-51.4, -104.6, 0.9], [-58, -124.4, 1.2], [-46.8, -139.6, 0.2], [-47.4, -140.6, 1], [-60.4, -110.8, 0.5]], y); rubble(S, -39.6, -98.6, 2, 2.8, 0.8, y, { n: 7, tone: 0.5 }); rubble(S, -43, -128, 1.8, 2.4, 0.8, y, { n: 6, tone: 0.5 }); graves(c, y, [[-56.2, -113.4], [-56.2, -127.6, 0, 1]]); runner(S, [-52.6, -92], [-52.6, -104.4], 3.8, y, { tone: 0.5 }); runner(S, [-49.6, -112], [-50.4, -130], 3.8, y, { tone: 0.5 }); hole(c, S, -61, -141.4, 1.2, y, { tone: 0.5 });
  embers(c, X, [[-66, D.y - 3.2, 3, 0.8], [-54.8, -107.2, 2, 0.7]], y); age(c, p, { each: 60 }); for (const [x, z, r] of [[-52, -98, 13], [-53, -118, 14], [-55, -139, 14]]) c.rock(S, x, z, r, y - 5, round(-z), 1.2);
  c.rock(S, -39.8, -89.2, 3.8, -2.9, 87, 1.2); // the last arch of the road from the choir stands on it
}
// candles tied up in bundles and never opened
function bundles(c, B, L, y) { B.part(() => { for (const [x, z, a] of L) { for (let i = 0; i < 9; i++) { const u = (i % 3) * 0.2 - 0.2, h = 0.1 + ((i / 3) | 0) * 0.17; B.add('wax', new T.CylinderGeometry(0.095, 0.095, 1.05, 10).rotateX(H), [x + cos(a) * u, y + h, z - sin(a) * u], { r: [0, a, 0], heat: 0.02, size: 1, tone: B.R(0.85, 1) }); } for (const s of SIDES) B.add('rope', new T.TorusGeometry(0.34, 0.03, 6, 20).scale(1, 0.86, 1), [x + sin(a) * s * 0.3, y + 0.27, z + cos(a) * s * 0.3], { r: [0, a, 0], uv: true, size: 6 }); } }); void c; }
// One panel of the screen. A blow brings it down, and behind it lies the chapel where somebody kept a flame
function secret(c, S, X, s, u, y) {
  const [x, z] = s.at(u, 0.45), parts = moved(c, S, X, { x: 0, y: 0, z: 0, k: 1 }, (Q) => { for (const h of [0.87, 2.6, 4.33]) Q.block(x, y + h, z, 3.75, 1.71, 0.5, s.yaw + 0.02, 0.45, { b: 0.03, jit: 0.02 }); const o = { u, y: y + 0.02, w: 2.5, spring: 3.4, q: 0.8, v: 0 }; arch(Q, s, { ...o, orders: 1, t: 0.28, deep: 0.5, tone: 0.62 }); jambs(Q, s, { ...o, orders: 1, t: 0.28, deep: 0.5, tone: 0.6 }); const [a, b] = s.at(u, -0.1); Q.block(a, y + 0.6, b, 1.4, 1.1, 0.8, s.yaw, 0.56); });
  for (const s_ of SIDES) c.w.halos.push([x + 0.5, y + 0.5, z + s_ * 1.92, 0.9, 0xffa850]); c.w.lamps.push([x + 2.2, y + 0.4, z + 1.8, 0.22, y, 0xffb060, 4]);
  let t = -1; c.watching.push((game, dt) => { const { p } = game, a = p.act; if (t < 0) { if (!a || a.id === 'dodge' || a.id === 'arrive' || a.t < 0.16 || hypot(p.x - x, p.z - z) > 4.6) return; t = 0; c.lay.open('reliquary-secret-door'); import('../audio.js').then(({ sfx }) => sfx('fissure')); game.shake?.(0.3); } if (t > 2.6) return; t += dt; const f = min(1, t / 2.4), down = 6.4 * f * f * (3 - 2 * f); for (const m of parts) { m.position.y = -down; m.position.z = (1 - f) * sin(t * 47) * 0.03; if (t > 2.6) m.visible = false; } });
}
function kept(c, p, B) {
  const { S, X } = c.area('kept'), y = 4; for (const e of c.edges(p.id)) {
    const low = e.n[1] > 0.35, gate = e.n[0] > 0.8; c.sole(S, e, 1.5, { y, down: 6, tone: 0.42 }); border(S, e, { y, tone: 0.56 }); wall(S, e, { y, v: 0.75, d: 0.9, tone: 0.5, w: 1.05, top: low ? y + 1.3 : gate ? y + 6.4 : y + 7.4 + sin(e.x * 3) * 0.3, from: -e.L / 2 - 0.75 * (e.miter?.[0] ?? 0), to: e.L / 2 + 0.75 * (e.miter?.[1] ?? 0) });
    if (low || gate) continue; S.along(e, 0.1, y + 1.2, 0.18, 1.1, { tone: 0.62 }); S.along(e, 0.3, y, 1.2, 0.5, { tone: 0.46 }); S.along(e, 0.2, y + 6.0, 0.24, 0.8, { tone: 0.64 }); const [x, z] = e.at(-e.L / 2, 0.22); if (c.once(x, z, 1.6)) pier(S, x, z, { y: y + 1.36, h: 4.7, r: 0.26, tone: 0.66, base: false }); if (X.R() < 0.6) shelf(c, X, e, 0, -0.1, y + 1.38, e.L, { n: 3, size: 0.8, drip: 0.5, burn: false });
  }
  const j = zone(c, 'kept-flame-jar'); jar(c, S, B, X, j.x, j.y, y); course(S, p.x, y - 0.09, p.z, 5.2, 6.1, 0.102, 22, { tone: 0.56, nose: 0.01, wear: 0.003 }); c.mark('rose', p.x, p.z, 8, { y, yaw: 0 }); ashes(c, X, [[p.x - 6.6, p.z + 3, 4], [p.x + 5.4, p.z - 5.6, 5], [p.x - 5.8, p.z - 5, 5]], y); age(c, p, { each: 45 }); c.rock(S, p.x, p.z, 11, y - 5.4, 85, 1.2);
}

/* ---------- the way outside ---------- */
function ambulatory(c, p, B) {
  const { S, X } = c.area('ambulatory'), y = 0; void B;
  for (const e of c.edges(p.id)) {
    if (e.n[0] < -0.8) { c.crag(S, e, y - 0.6, 1.1); storeys(c, S, X, e, { bay: 6.2, h1: 8.8, h2: 7.6, v: 1.3, r: 0.8, tone: 0.52, burn: false, top: ((q) => (u) => y + 15.4 - max(0, e.at(u)[1] + 106) * 0.7 + q(u))(broken(-2.6, 1.8, 71)), upper: (i) => (i ? 'window' : 'open'), seed: 3 }); border(S, e, { y, tone: 0.56 }); continue; }
    if (e.n[1] < -0.5) { stump(c, S, X, e, { lo: 0.8, hi: 3.8, seed: 73 + round(e.x) }); continue; }
    if (south(e)) { stump(c, S, X, e, { seed: 75 }); continue; }
    crumble(c, S, e, { tone: 0.6, much: 1.5 }); S.under(e, { y: y - 1.8, v: -0.2, down: 2.6, tone: 0.42, h: 0.86, w: 1.6 }); c.crag(S, e, y - 0.9, 1.15); for (let u = -e.L / 2 + 2; u < e.L / 2 - 1; u += X.R(3, 6)) c.mark('crack', ...e.at(u, -1.6), X.R(5, 8), { y });
  }
  // what held the wall up still stands outside, and leans on nothing: arches go over one's head from their spires to what is left of the piers
  for (const [z, h, whole] of [[-88.4, 9.6, true], [-100.4, 12, true], [-111, 10.4, false]]) { const x = 50.4 + (z + 100) * 0.05, X1 = 68.6; braced(c, S, x, z, y, h, { seed: round(-z), room: p, tone: 0.58 }); rubble(S, x - 1.9, z + 2.6, 2.2, 1.8, 0.8, y, { n: 7, tone: 0.6 }); ashes(c, X, [[x - 1.7, z + 0.6, 4]], y); spire(S, X1, z, { y0: -17, top: h - 3.4, w: 2.3, tone: 0.5, snapped: !whole }); flyer(S, [X1 - 1, h - 5, z], [x + 0.8, h - 1.6, z], { w: 1.05, tone: 0.56, whole }); c.rock(S, X1, z, 5.4, -14, round(-z), 1.3); }
  { const g = c.edge([50.9, -98.4], [50.9, -90.4], [-1, 0], { y, room: p }); wall(S, g, { y, v: 0.3, d: 1.2, tone: 0.56, top: ((q) => (u) => y + 1.0 + (abs(u) / 4) ** 2 * 1.3 + q(u))(broken(-0.4, 0.6, 77, 1.1)) }); c.solid(...g.at(0, 0.3), 4, 0.8, g.yaw, { y, h: 2 }); rubble(S, 53.2, -93.6, 2.4, 4, 0.8, y, { n: 12, tone: 0.6 }); }
  c.deck([[51, -81.4], [54.6, -81.4], [54.6, -78.6], [51, -78.6]].map(([x, z]) => [x, y - 0.006, z]), 'pale'); graves(c, y, [[33, -90.4], [36.4, -90.4, 0, 2], [32.6, -108.6, 0.2], [36, -109.6, 0.2, 1], [44.6, -86, H], [46, -114, 0.4]]); column(c, S, 56.4, -95.4, -2.0, y, { n: 4, r: 0.85, tone: 0.6 }); column(c, S, 33.4, -97.4, 1.1, y, { n: 3, r: 0.72, tone: 0.6, head: false });
  for (const [x, z, w, d, h] of [[29.4, -104.4, 2.6, 3.4, 1.4], [30.8, -86, 2.6, 2, 1], [58.6, -89.4, 3, 2.2, 0.9], [40.2, -117.4, 3.6, 1.6, 1], [59.8, -110.6, 2.4, 2, 0.8]]) rubble(S, x, z, w, d, h, y, { n: round(w * d * 1.3), tone: 0.6 }); hole(c, S, 46.8, -106.6, 1.7, y); hole(c, S, 57.2, -100.6, 1.5, y); put(c, 'hallBlocks', 53.4, -84.4, 0.6, 0.6, y); ashes(c, X, [[27.6, -97.6, 5, 1, 0.8], [30.4, -112.6, 4], [48.2, -119, 4], [42, -82.4, 4]], y); put(c, 'hallLantern', 43.8, -118.2, 0, 1, y);
  age(c, p, { each: 60 }); c.rock(S, 44, -100, 20, y - 6, 91, 1.0); c.rock(S, 55, -98, 12, y - 6, 92, 1.3); c.rock(S, 34, -104, 12, y - 6, 93, 1.2); islet(c, S, 84, -6, -104, -0.9, { w: 12, h: 12, seed: 21 }); islet(c, S, 82, 2, -78, -0.7, { w: 10, h: 10, seed: 22 });
}
function bastion(c, p, B) {
  const { S, X } = c.area('bastion'), y = 4; void B; for (const e of c.edges(p.id)) { border(S, e, { y, tone: 0.6 }); plain(c, S, X, e, { down: 6, posts: 5, wax: e.L > 5 ? cold(6) : null }); }
  // the foot of the buttress that this place was built round, and its arch, which goes nowhere any more
  spire(S, 48.4, -147.4, { y0: y - 1, top: y + 9.4, w: 2.8, tone: 0.54, snapped: true }); spire(S, 34.6, -147.4, { y0: -14, top: y + 5, w: 2.4, tone: 0.46 }); flyer(S, [35.6, y + 3.4, -147.4], [47.2, y + 8, -147.4], { tone: 0.52 }); c.rock(S, 34.6, -147.4, 5.4, -11, 95, 1.4); rubble(S, 49.4, -143.6, 3.4, 2.4, 1.3, y, { n: 11, tone: 0.58 }); rubble(S, 50.4, -151.4, 2.8, 2, 0.9, y, { n: 8, tone: 0.58 });
  braced(c, S, 49.6, -147.4, y, 7.6, { w: 5.2, seed: 7, room: p, tone: 0.54, face: 1 }); put(c, 'hallLantern', 70.8, -150.6, 0, 1, y); embers(c, X, [[70.6, -144.6, 3]], y); ashes(c, X, [[63.6, -134.6, 5, 1, 0.8], [47, -139.6, 4], [64.4, -159.6, 5, 1, 0.8], [55, -159.6, 4], [71.6, -140.6, 4]], y); S.part('paving', () => { course(S, 59.8, y - 0.095, -147.2, 5.6, 6.5, 0.108, 24, { tone: 0.56, nose: 0.01, wear: 0.003 }); course(S, 59.8, y - 0.095, -147.2, 0.1, 1.3, 0.108, 8, { tone: 0.6, nose: 0.01, wear: 0.003 }); }); graves(c, y, [[56, -137.2], [62.4, -157, 0, 1]]); column(c, S, 65.6, -138.6, -1.2, y, { n: 3, r: 0.8, tone: 0.58 }); hole(c, S, 67.2, -154.4, 1.3, y); hole(c, S, 54.6, -141, 1.1, y);
  age(c, p, { each: 50 }); c.rock(S, p.x, p.z, 15.5, y - 5.4, 96, 1.2); islet(c, S, 92, -2, -164, -0.8, { w: 11, h: 11, seed: 24 });
}

/* ---------- the transept ---------- */
// A piece of the wall that still stands: two windows, and between them a buttress with a gable and a saint in it. what: which way it falls away
function fragment(c, S, X, e, u, { y = e.y, w = 14.5, h = 15.4, K = 1.32, fall = 1, seed = 1, tone = 0.54, who = 'pray', one = false } = {}) {
  const f = c.part(e, u - w / 2, u + w / 2); f.y = y; const o = { y, w: 2.9 * K, spring: 4.6 * K, q: 0.86, v: 0.5 }, U = one ? [-fall * w * 0.27] : [-w * 0.27, w * 0.27], open = within(2.9 * K, 4.6 * K, 0.86, 0.5), rough = broken(-1.9, 1.0, seed, 1.5), top = (a) => { const t = (a * fall) / (w / 2); if (one && t > 0.16) return y + 2.4 + 8 * Math.exp(-(t - 0.16) / 0.09) + rough(a) * 0.7; return y + h - 0.6 - max(0, t) ** 1.6 * h * 0.42 - max(0, -t - 0.55) * h * 0.5 + rough(a); };
  c.deck([f.at(-w / 2 - 0.8, -0.2), f.at(w / 2 + 0.8, -0.2), f.at(w / 2 + 0.8, 2.4), f.at(-w / 2 - 0.8, 2.4)].map(([x, z]) => [x, y - 0.006, z]), c.look['snuffed-transept']); S.under(f, { L: w + 1.6, y: y - 0.1, v: 2.4, down: 6, tone: 0.44, h: 0.86, w: 1.6 });
  wall(S, f, { y, v: 0.5, d: 1.5, tone, top, hole: (a, q) => U.some((b) => q > y + 1.0 && open(a - b, q - y)) }); for (const b of U) { arch(S, f, { ...o, u: b, orders: 2, t: 0.3, deep: 1.9, tone: tone * 1.14 }); jambs(S, f, { ...o, u: b, y: y + 0.96, spring: 4.6 * K - 0.96, orders: 2, t: 0.3, deep: 1.9, tone: tone * 1.1 }); S.along({ ...f, miter: undefined, at: (a, v) => f.at(a + b, v) }, 0.5, y + 0.86, 0.22, 1.8, { L: 3.2 * K, tone: tone * 1.2 }); shelf(c, X, f, b, -0.15, y + 1.09, 2.6, { n: 5, size: 1, burn: false }); }
  for (const s of SIDES) { const [x, z] = f.at(s * (w / 2 - 0.4), 0.3); pier(S, x, z, { y, h: s * fall > 0 ? h * (one ? 0.24 : 0.44) : h * 0.62, r: 0.92, yaw: e.yaw, tone: tone * 1.1, snapped: true, capital: false }); }
  const [x, z] = f.at(0, -0.45); S.part('pier', () => { const P = (u, v, q, a, t, d, more) => { const [m, n] = f.at(u * K, v * K + 0.45 * (K - 1)); S.block(m, y + q * K, n, a * K, t * K, d * K, e.yaw, tone * (more?.k ?? 1), { b: 0.06, ...more }); };
    for (const [q, t, a, d] of [[0, 1.5, 2.3, 1.7], [1.5, 0.24, 2.5, 1.9], [6.6, 1.2, 2.1, 1.4], [7.8, 0.24, 2.4, 1.7]]) P(0, -0.45, q + t / 2, a, t, d, { k: t < 0.3 ? 1.25 : 1.02 }); P(0, 0.1, 4.2, 1.7, 5.4, 0.5, { k: 0.7 }); for (const s of SIDES) { P(s * 0.88, -0.45, 4.2, 0.36, 4.9, 1.4, { k: 1.05 }); P(s * 0.6, -0.95, 6.2, 0.7, 0.3, 0.4, { k: 1.2, roll: -s * 0.8 }); P(s * 0.52, -0.5, 8.7, 1.5, 0.26, 1.7, { k: 1.25, roll: -s * 0.98 }); } P(0, 0, 8.5, 1.1, 1.1, 1.3); P(0, -0.45, 9.5, 0.3, 0.6, 0.3, { k: 1.3 }); });
  if (who) { const [m, n] = f.at(0, -0.72); saint(S, m, y + 1.74 * K, n, e.yaw, { k: 1.18, pose: who, tone: 1.05 }); } c.solid(x, z, 1.7, 1.4, e.yaw, { y, h: 6 }); c.solid(...f.at(0, 0.5), w / 2, 0.9, e.yaw, { y, h: 6 });
  return f;
}
// Past the edge in the north-east a saint as tall as a house still holds out a bowl with fire in it, on what is left of a tower. Wax of many years hangs from the bowl and covers its feet
function watcher(c, S, X, x, z, y) {
  const k = 3.05, yaw = -0.85, n = [sin(yaw), cos(yaw)], t = [n[1], -n[0]], f = (u, v) => [x + t[0] * u + n[0] * v, z + t[1] * u + n[1] * v], top = y - 0.6; c.rock(S, x, z, 6.4, y - 9, 219, 1.5);
  for (const [Y, h, w, tone] of [[-10, 5.4, 6.6, 0.4], [-4.6, 0.5, 7.2, 0.62], [-4.1, 2.9, 5.6, 0.5], [-1.2, 0.3, 6.2, 0.62], [-0.9, 0.3, 6.6, 0.7]]) { const m = round(w / 1.5), q = max(1, round(h / 0.75)); for (let j = 0; j < q; j++) for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { if (a && b && a < m - 1 && b < m - 1 && !(j === q - 1)) continue; const [e, g] = f(((a + 0.5) / m - 0.5) * w, ((b + 0.5) / m - 0.5) * w); S.block(e, y + Y + ((j + 0.5) * h) / q, g, w / m - 0.02, h / q - 0.02, w / m - 0.02, yaw, tone * S.R(0.86, 1.13), { b: 0.05 }); } }
  for (const a of SIDES) for (const b of SIDES) { const [e, g] = f(a * 2.5, b * 2.5); S.block(e, y - 2.7, g, 1, 2.8, 1, yaw, 0.68, { b: 0.1 }); }
  saint(S, x, top - 0.04, z, yaw, { k, pose: 'bowl', tone: 0.92 });
  // the back of a niche behind it, broken off over its shoulder
  for (let i = 0; i < 15; i++) for (let j = 0; j < 4; j++) { const Y = i * 0.78; if (Y > 11.4 - j * 1.9 + sin(i + j * 2) * 0.5) continue; const [e, g] = f(-2.25 + (j + (i % 2) * 0.3) * 1.25, -2.15); S.block(e, top + Y + 0.39, g, 1.24, 0.76, 1.1, yaw, 0.5 * S.R(0.85, 1.12), { b: 0.06 }); } { const [e, g] = f(-2.7, -1.5); pier(S, e, g, { y: top, h: 10.6, r: 0.42, n: 6, yaw, tone: 0.66, snapped: true, capital: false }); }
  if (c.w.fit) return; const bowl = f(0, 0.6 * k), Y = top + 2.2 * k; blaze(c, bowl[0], Y + 0.3, bowl[1], 0.66); blaze(c, bowl[0] + 0.3, Y + 0.24, bowl[1] + 0.2, 0.4); c.w.halos.push([bowl[0], Y + 1.4, bowl[1], 8, 0xb06a28]); const lit = f(0, 3.4); c.w.lamps.push([lit[0], Y + 0.9, lit[1], 5.5, y, 0xffb060, 15], [lit[0], top + 2.4, lit[1], 3.4, y, 0xffb060, 10]);
  X.run(bowl[0] + n[0] * 0.26 * k, Y - 0.06, bowl[1] + n[1] * 0.26 * k, n, 1.3, Array.from({ length: 8 }, (_, i) => [(i - 3.5) * 0.17, X.R(0.5, 2.6), X.R(0.06, 0.12)]), { deep: 0.3, out: 0.08, h: 0.05, skin: 0.1, wide: 0.13, join: 0.66, cap: 2.0 });
  for (const [u, v, m] of [[-1.9, 1.9, 9], [0.1, 2.3, 10], [1.9, 1.8, 9], [-2.6, 0.2, 5], [2.6, 0.1, 5]]) { const [e, g] = f(u, v); bank(X, e, top, g, 1.9, 1.4, 0.3, m, { yaw, size: 0.17 }); } const e = f(0, 3.3); X.run(e[0], top + 0.04, e[1], n, 5.6, Array.from({ length: 18 }, (_, i) => [(i - 8.5) * 0.31, X.R() < 0.4 ? X.R(2.4, 4.4) : X.R(0.6, 1.9), X.R(0.08, 0.15)]), { deep: 1.0, out: 0.16, h: 0.08, skin: 0.1, wide: 0.15, join: 0.66, cap: 2.4 });
}
function transept(c, p, B) {
  const { S, X } = c.area('transept'), y = 4; const E = c.edges(p.id);
  for (const e of E) {
    border(S, e, { y, tone: 0.6 }); if (e.L < 5) { plain(c, S, X, e, { posts: 3 }); continue; }
    c.crag(S, e, y - 0.8, 1.1); if (north(e)) { // two pieces of wall, and a low balustrade of rubble between them
      for (const [x, k] of [[2.4, 1], [21.6, -1]]) { const u = (x - e.x) * e.t[0], f_ = fragment(c, S, X, e, u, { fall: k * e.t[0], seed: x }); for (const s of SIDES) { const [q, l] = f_.at(s * 6.0, -0.32); links(S, [q, y + 8.6, l], [...f_.at(s * 1.3, -0.62)].toSpliced(1, 0, y + 9.6), 1.4, 0.24, [0.3, 0.25, 0.19]); } }
      for (const [a, b] of [[-e.L / 2, (2.4 - 7.25 - e.x) * e.t[0]], [(2.4 + 7.25 - e.x) * e.t[0], (21.6 - 7.25 - e.x) * e.t[0]], [(21.6 + 7.25 - e.x) * e.t[0], e.L / 2]].map((q) => q.sort((m, n) => m - n))) { if (b - a < 0.9) continue; const g = c.part(e, a, b); g.y = y; c.sole(S, g, 1.3, { y, down: 5 }); wall(S, g, { y, v: 0.45, d: 1, tone: 0.52, top: ((q) => (u) => y + q(u))(broken(0.7, 1.7, a + 80, 1.3)) }); shelf(c, X, g, 0, 0.3, y + 0.52, min(3, g.L), { n: 5, burn: false }); } continue;
    }
    if (west(e) || east(e)) { const k = west(e) ? -1 : 1, z0 = west(e) ? -194.2 : -191, u = (z0 - e.z) * e.t[1], w = 14.5; fragment(c, S, X, e, u, { fall: -e.t[1], seed: 30 + k, who: k > 0 ? 'broken' : null, one: k < 0 }); for (const [a, b] of [[-e.L / 2, u - w / 2], [u + w / 2, e.L / 2]]) { if (b - a < 0.8) continue; const g = c.part(e, a, b); g.y = y; stump(c, S, X, g, { lo: 0.7, hi: 1.9, seed: a + 90, every: 5 }); }
      for (const [z, h] of west(e) ? [[-185.4, 6.4], [-181, 3.6]] : [[-182.2, 5.6], [-179, 3]]) { const [x, q] = e.at((z - e.z) * e.t[1], 0.5); pier(S, x, q, { y, h, r: 0.9, tone: 0.58, snapped: true, capital: false }); } continue; }
    stump(c, S, X, e, { lo: 1.0, hi: 2.1, seed: 95, every: 5, cold: 1 });
  }
  // the gable that came down in the west: it lies on its side with its arch, and its rib leans on it
  { const F = zone(c, 'transept-fallen-rib'), a = -0.35, at = (u, v) => [F.x + cos(a) * u + sin(a) * v, F.y - sin(a) * u + cos(a) * v], g = c.edge(at(0, -4.7), at(0, 4.7), [cos(a), -sin(a)], { y, room: p }), q = broken(-0.35, 0.35, 97, 0.9), slope = (u) => 5.9 - abs(u) * 1.12, dir = g.at(1)[1] > g.at(-1)[1] ? 1 : -1, cut = (u) => 2.95 + 2.7 * Math.exp(-max(0, u * dir + 0.55) / 0.42) - max(0, u * dir - 1.5) * 0.5, O = [-1.55, 1.55].map((u) => ({ u, y, w: 1.9, spring: 0.7, q: 0.86, v: 0 })), H0 = within(1.9, 0.7, 0.86, 0.3);
    wall(S, g, { y, v: 0, d: 1.7, tone: 0.56, h: 0.6, top: (u) => y + max(0.3, min(slope(u), cut(u)) - 0.3 + q(u) * (u * dir > -0.4 ? 1.1 : 0.35)), hole: (u, h) => O.some((o) => H0(u - o.u, h - y)) }); for (const o of O) { arch(S, g, { ...o, orders: 2, t: 0.24, deep: 2.1, tone: 0.68 }); jambs(S, g, { ...o, orders: 2, t: 0.24, deep: 2.1, tone: 0.66 }); }
    S.part('gable', () => { for (const s of SIDES) for (let i = 0; i < 6; i++) { const u = s * (0.35 + i * 0.78); if (u * dir > 0 || (i === 0)) continue; const [x, z] = g.at(u); S.block(x, y + slope(u) + 0.02, z, 1.2, 0.42, 2.2, g.yaw, 0.7 * S.R(0.9, 1.1), { roll: -s * Math.atan(1.12), b: 0.07 }); S.block(x, y + slope(u) - 0.42, z, 1.2, 0.36, 1.95, g.yaw, 0.6, { roll: -s * Math.atan(1.12), b: 0.05 }); } }); c.solid(...g.at(0), 4.8, 1.0, g.yaw, { y, h: 4 });
    rubble(S, ...at(0.4, 3.6), 3, 3, 1.3, y, { n: 14, tone: 0.6 }); rubble(S, ...at(0.6, -3.8), 3, 2.8, 1.2, y, { n: 13, tone: 0.6 }); rubble(S, ...at(2.6, 0), 1.8, 3, 0.5, y, { n: 9, tone: 0.6 }); ashes(c, X, [[...at(2.3, 2.7), 7, 1.1, 1], [...at(2.2, -2.9), 6, 1.1], [...at(3.6, -0.4), 5]], y); embers(c, X, [[...at(1.9, 0.6), 5, 1.1]], y);
    const [x, z] = at(4.4, 0.4); drift(B, x - 0.8, y, z, 2.4, 1.2, { seed: 7, yaw: 1.2 }); stream(B, [[x, z + 0.6], [x + 2, z + 2], [x + 4.4, z + 2.2], [x + 7, z + 1]], y, { wide: 0.45, seed: 5 }); stream(B, [[x - 0.6, z + 1.6], [x + 0.2, z + 4], [x - 1.4, z + 6]], y, { wide: 0.45, seed: 6 }); }
  // candles that somebody stood in the cold wax, and the light they still give
  for (const [x, z, n, k] of [[20.9, -188.9, 6, 1], [25.6, -183.2, 8, 1.15], [30, -180, 5, 0.9], [22, -182, 4, 0.8], [32.6, -175.6, 9, 1.2], [-9.5, -199, 9, 1.2], [-8, -182, 7, 1], [34, -201, 7, 1.1]]) if (c.lay.shapeOf(x, z)) { cluster(c, X, x, z, y, { n, size: k, pool: k * 0.55, tall: 1.15 }); spill(c.w, x, y, z, 5.5 * k, { power: 0.8 }); }
  // the river of cold wax comes from a great candle that broke over a fallen column. It went round by the wall, into the circle, and set there
  for (const [x, z, r, h, seed] of [[35.8, -187.8, 0.47, 1.9, 12], [36.3, -189.1, 0.42, 0.84, 15], [35, -186.6, 0.36, 0.6, 16]]) candle(B, x, y + 0.05, z, { r, h, seed, runs: 13, foot: 0.1, cool: 0.5, reach: 1, hot: 0.07, deep: 1.6 }); drift(B, 35.4, y, -186.8, 1.5, 2.4, { seed: 11, thick: 0.34 });
  stream(B, [[35, -185.8], [32.8, -183.2], [29.6, -180.5], [25.8, -182.2], [24, -186.6], [20.6, -189.4], [18, -192.6]], y, { wide: 0.72, seed: 8 }); stream(B, [[24.4, -185.4], [21.8, -184], [20.8, -181.8]], y, { wide: 0.42, seed: 13 }); stream(B, [[30.2, -180.8], [32.2, -178.4], [32.8, -176.2]], y, { wide: 0.5, seed: 14 }); drift(B, 32.8, y, -175.4, 2, 1.1, { seed: 9, yaw: 0.7 }); drift(B, 12, y, -169, 3.6, 1.6, { seed: 10 }); drift(B, 12, y, -210.4, 4.6, 1.5, { seed: 12 });
  for (const id of ['transept-brazier-nw', 'transept-brazier-ne']) { const b = zone(c, id); brazier(c, B, b.x, b.y, y, { yaw: b.x * 0.1 }); }
  ashes(c, X, [[8.6, -210.6, 8, 1.2, 1], [15.4, -210.2, 7, 1.1], [35.8, -199.6, 7, 1.1, 1], [37.6, -186.4, 6, 1.1], [37.4, -181, 6, 1, 0.9], [-13.6, -186.4, 7, 1.2], [-13.4, -200.8, 5], [24.4, -168.6, 6, 1.1], [2.6, -168.4, 6, 1.1, 0.9], [9.6, -168.6, 6], [31.6, -174.4, 5], [-6.6, -170.4, 4]], y); embers(c, X, [[5.2, -210.2, 4, 0.9], [18.8, -210.2, 4, 0.9], [-0.4, -209.6, 3, 0.9], [24.4, -209.6, 3, 0.9]], y);
  // in the west, under the wall, pilgrims went on setting down candles long after the rest had gone out
  heap(c, X, [[-13.7, -200.2, 14, 1.35, 0.9], [-14.2, -197, 10, 1.15, 0.8], [-11.6, -203.6, 11, 1.2, 0.85]], y); c.w.lamps.push([-12.6, y + 3.4, -199.4, 1.3, y, 0xffc088, 13]);
  // the moon stands over the broken east wall, and its light lies across the floor in the shape of a window
  shaft(c, [43, y + 27, -214], [0, y - 0.5, -188], 6.5); cast(c, 'window', 0, y, -187, 18, 24, { yaw: -0.95, colour: 0x5a78b4, blur: 7 }); c.w.lamps.push([0, y + 6, -187, 1.9, y, 0x8fb0f0, 17]);
  watcher(c, S, X, 40.9, -206.6, y);
  // the floor of the fight: rings and circles that cross, let into the flags
  lampFloor(c, 12, y, -188.6, 11, 'vaults');
  // round it a kerb, and bands of long stones that go on to the walls; between them some quarters are laid in setts, others in great slabs, and feet have worn paths
  yard(c, { S }, p, { x: 12, z: -188.6, y, r0: 13.9, r1: 30, tone: 0.5, bands: [30, 60, 90, 120, 150, 210, 240, 270, 300, 330].map((a) => [a, 1.5]), rings: [[13, 0.9], [19.6, 0.8]], fields: [[32, 58, 14, 19], [122, 148, 14, 19], [212, 238, 14, 19], [302, 328, 14, 19], [62, 88, 20, 27, 1.25, 1.25], [92, 118, 20, 27], [242, 268, 20, 27], [272, 298, 20, 27, 1.25, 1.25], [152, 208, 20.2, 27, 0.7]], keep: (x, z) => hypot(x - 28.6, z + 202) < 2 });
  for (const [x, z, s, k] of [[2, -180, 11, 'soot'], [25, -195, 12, 'soot'], [-5, -190, 10, 'soot'], [15, -205, 11, 'dust'], [22, -177, 10, 'dust'], [0, -200, 10, 'dust'], [12, -174, 10, 'soot']]) c.mark(k, x, z, s, { y: y + 0.03 });
  // the two fires shine up the piers, the arches and the saints over them
  for (const id of ['transept-brazier-nw', 'transept-brazier-ne']) { const b = zone(c, id); for (const [h, v, k] of [[3.4, 1.6, 4], [7.5, 2.6, 5.5], [12, 3.4, 4.5]]) c.w.lamps.push([b.x, y + h, b.y + v, k, y, 0xffb765, 16]); c.w.halos.push([b.x, y + 5, b.y - 1.4, 9, 0x6a3a14]); cast(c, 'pool', b.x, y, b.y + 3, 17, 15, { colour: 0x94703c }); } inlay(B, y, [[10.2, -166.9, -177.4], [13.8, -166.9, -177.4], [10.2, -199.8, -210], [13.8, -199.8, -210]].map(([x, a, b]) => [[x, a], [x, b]]), { w: 0.1 });
  graves(c, y, [[-4, -172.6, 0.6], [30.4, -205.6, 0.7, 1], [-4.8, -207.6, -0.7, 2], [32, -194.8, 0, 0], [32, -189, 0, 1]]); hole(c, S, 28.6, -202, 1.4, y); rubble(S, 33.4, -205, 2.6, 2, 0.9, y, { n: 8, tone: 0.56 }); rubble(S, 26.6, -169, 3, 1.8, 0.8, y, { n: 8, tone: 0.56 }); column(c, S, 33.8, -184.4, 2.7, y, { n: 3, r: 0.8, tone: 0.56 }); column(c, S, 1.6, -173.6, 0.5, y, { n: 3, r: 0.75, tone: 0.56 }); rubble(S, 24, -174.4, 3, 1.6, 0.9, y, { n: 9, tone: 0.56 }); ashes(c, X, [[4.4, -172.2, 6, 1.1, 0.8], [21.6, -172.4, 7, 1.1], [26.6, -175.6, 4]], y); embers(c, X, [[22.8, -173.2, 3, 0.9]], y);
  age(c, p, { each: 85, keep: [[12, -188.6, 5]] }); c.rock(S, 12, -190, 24, y - 6, 101, 0.9); c.rock(S, -4, -190, 13, y - 6, 102, 1.2); c.rock(S, 29, -190, 13, y - 6, 103, 1.2); islet(c, S, 66, -2, -200, -1.0, { w: 12, h: 13, seed: 25 }); islet(c, S, -42, -3, -196, 1.0, { w: 12, h: 11, seed: 28 });
}

/* ---------- the saints ---------- */
function saints(c, p, B) {
  const { S, X } = c.area('saints'), y = 7; let n = 0;
  for (const e of c.edges(p.id)) {
    if (south(e) || (e.n[1] > 0.3 && e.L < 8)) { stump(c, S, X, e, { seed: 111 + round(e.x) }); continue; }
    if (east(e)) { c.crag(S, e, y - 0.8, 1); storeys(c, S, X, e, { bay: 5.4, h1: 7, h2: 2.6, v: 1.1, r: 0.62, tone: 0.54, burn: false, rails: true, upper: () => 'blank', top: ((q) => (u) => y + 7.4 + q(u))(broken(-3, 1.4, 113)) }); border(S, e, { y, tone: 0.56 }); continue; }
    if (e.L < 3) { stump(c, S, X, e, { lo: 3, hi: 5, seed: 115 }); continue; }
    // niches side by side in a wall two metres deep, and in each a saint who holds out an empty dish
    c.crag(S, e, y - 0.8, 1.1); c.sole(S, e, 2.7, { y, down: 5 }); border(S, e, { y, tone: 0.56 }); const m = max(1, round(e.L / 4.4)), w = e.L / m, U = Array.from({ length: m }, (_, i) => (i + 0.5 - m / 2) * w), o = { w: 2.3, spring: 5, q: 0.8 }, holes = U.map((u) => nicheHole(u, o)), top = broken(-0.9, 1.3, 117 + round(e.z)); wall(S, e, { y, v: 0.7, d: 1.4, tone: 0.5, from: -e.L / 2 - 0.7 * (e.miter?.[0] ?? 0), to: e.L / 2 + 0.7 * (e.miter?.[1] ?? 0), top: (u) => y + 9.4 + top(u), hole: (u, q) => holes.some((h) => h(u, q - y)) });
    for (const [h, t, d] of [[7.6, 0.26, 1.9], [7.86, 0.18, 2.2]]) S.along(e, 0.6, y + h, t, d, { tone: 0.62, piece: 1.8 }); U.forEach((u, i) => { niche(c, S, X, B, e, { ...o, u, v: 0.7, who: ['bowl', 'bowl', null, 'bowl', 'broken', 'bowl', null][n % 7], k: 1.02, plinth: 1.1, burn: false, tone: 0.54, turn: S.R(-0.12, 0.12) }); n++; if (i % 2 === 0) dead(c, X, ...e.at(u + 1.5, -1.4), y, { n: 4 }); }); for (let i = 0; i <= m; i++) { const [x, z] = e.at((i - m / 2) * w, -0.05); if (c.once(x, z, 1.4)) { S.add(turned([[0.42, 0], [0.42, 0.3], [0.3, 0.4], [0.24, 0.6], [0.24, 6.6], [0.32, 6.8], [0.4, 7.4], [0.46, 7.5], [0.46, 7.7], [0, 7.7]], 12), [x, y, z], { tone: 0.64 }); c.solid(x, z, 0.45, 0.45, 0, { y, h: 3 }); } }
  }
  c.mark('rose', p.x + 0.6, p.z + 1, 12, { y, yaw: 0.1 }); course(S, p.x + 0.6, y - 0.095, p.z + 1, 7.4, 8.2, 0.108, 32, { tone: 0.56, nose: 0.01, wear: 0.003 }); graves(c, y, [[-48.6, -230.4], [-44.6, -230.4, 0, 1], [-48.4, -252.4, 0, 2], [-29, -246, 0.1]]); ashes(c, X, [[-36, -228.4, 5], [-26, -240, 5, 1, 0.8], [-42, -248.6, 4], [-30.6, -231.4, 4]], y); embers(c, X, [[-48.6, -249.4, 4, 1], [-32.6, -255.4, 5, 1.1], [-26.8, -251.6, 5, 1.1]], y);
  rubble(S, -46.8, -227.6, 2.8, 1.8, 0.9, y, { n: 8, tone: 0.54 }); put(c, 'hallAltar', -44.8, -254.8, 0.1, 1, y); age(c, p, { each: 55 }); c.rock(S, p.x, p.z, 18, y - 6, 121, 1.1); islet(c, S, -78, 0, -262, 1.0, { w: 12, h: 13, seed: 29 });
}
function pinnacle(c, p, B) {
  const { S, X } = c.area('pinnacle'), y = 10; void B; const E = c.edges(p.id); E.forEach((e, i) => { border(S, e, { y, tone: 0.6, w: 0.8 }); const a = atan2(e.x - p.x, e.z - p.z); if (a > 0.3 && a < 1.5) { crumble(c, S, e, { tone: 0.56 }); S.under(e, { y: y - 1.8, v: 0, down: 3, tone: 0.42, h: 0.86, w: 1.5 }); return; } plain(c, S, X, e, { posts: 9, down: 5, wax: i % 2 ? cold(3) : null }); });
  spire(S, p.x + 7.4, p.z - 5.4, { y0: y - 1, top: y + 5.4, w: 2.3, tone: 0.56, yaw: 0.4 }); spire(S, p.x - 1.4, p.z - 15.6, { y0: -8, top: y + 3, w: 2.2, tone: 0.48, yaw: 0.2 }); c.rock(S, p.x - 1.4, p.z - 15.6, 5, -5, 131, 1.4); flyer(S, [p.x - 1.0, y + 1.4, p.z - 14.8], [p.x + 6.4, y + 4.6, p.z - 6.2], { w: 0.95, tone: 0.54 }); put(c, 'hallLantern', p.x + 1.2, p.z + 7.4, 0, 1, y); rubble(S, p.x + 4.4, p.z - 4, 2.2, 1.6, 0.8, y, { n: 7, tone: 0.58 }); ashes(c, X, [[p.x - 6.8, p.z + 2, 4], [p.x + 3, p.z + 6.6, 4]], y); course(S, p.x, y - 0.095, p.z, 3.4, 4.1, 0.108, 18, { tone: 0.58, nose: 0.01, wear: 0.003 }); bell(S, p.x - 4.4, p.z - 3.4, y, 0.4, 0.9); age(c, p, { each: 40 }); c.rock(S, p.x, p.z, 10.4, y - 5, 132, 1.5);
}

/* ---------- the last taper ---------- */
// The piers of the round choir, in degrees from north, and what stands between each two of them. From the south-west round to the north-east it is
// whole. Past that the drop begins
const PIERS = [-134, -110.5, -87, -63.5, -40, -10, 15, 40], KIND = ['door', 'saints', 'saints', 'arcade', 'way', 'saints', 'lancet'], RP = 24.6, SPRING = 13.4, PEAK = 14.5;
function round_choir(c, p, B) {
  const { S, X } = c.area('taper court'), y = FLOOR, V = X.R, bearing = (x, z) => (atan2(x - p.x, p.z - z) * 180) / PI;
  apronOf(c, S, p, -139, 45, 22.4, 27.6, { down: 7 }); for (let d = -136; d < 44; d += 7) boulder(S, ((q) => [q[0], y - 8 + 1.5 * sin(d), q[1]])(compass(p, d, 23)), [6, 5.4, 5], round(d) + 700, [0.38, 0.38, 0.4], { detail: 6 });
  // past the way to the overlook one more piece of it stands, and falls away to the drop
  apronOf(c, S, p, 56, 82, 22.4, 27.2, { down: 7 }); { const e = chord(c, p, 58.5, 77, RP - 0.4), side = (u) => u * (bearing(...e.at(1)) > bearing(...e.at(-1)) ? 1 : -1), q = broken(-0.8, 0.9, 161, 1.2), o = { u: side(-1.1) , y: y + 2.2, w: 1.7, spring: 3.4, q: 0.86, v: 0.3 }, h0 = within(1.7, 5.6, 0.86, 0.3); wall(S, e, { y, v: 0.3, d: 1.5, tone: 0.5, top: (u) => y + max(0.6, 10.4 - (side(u) + e.L / 2) * 1.25 + q(u)), hole: (u, h) => h > y + 2.2 && h0(u - o.u, h - y) }); arch(S, e, { ...o, orders: 2, t: 0.26, deep: 1.9, tone: 0.62 }); jambs(S, e, { ...o, orders: 2, t: 0.26, deep: 1.9, tone: 0.6 }); S.block(...((k) => [k[0], y + 2.1, k[1]])(e.at(o.u, 0.3)), 2.3, 0.22, 1.9, e.yaw, 0.62); shelf(c, X, e, o.u, -0.2, y + 2.22, 1.5, { n: 4 });
    for (const [u, h, r_] of [[-e.L / 2 + 0.3, 11, 0.95], [e.L / 2 - 0.5, 3.2, 0.85]]) pier(S, ...e.at(side(u), -0.25), { y, h, r: r_, yaw: e.yaw, tone: 0.6, snapped: true, capital: false }); rubble(S, ...e.at(side(2.4), -1.5), 2.6, 1.4, 0.9, y, { yaw: e.yaw, n: 9, tone: 0.56 }); c.solid(...e.at(0, 0.3), e.L / 2, 1.1, e.yaw, { y, h: 4 }); }
  /* the wall */
  for (const [i, d] of PIERS.entries()) { const [x, z] = compass(p, d, RP - 0.5), a = -(d * PI) / 180, last = i === PIERS.length - 1; pier(S, x, z, { y, h: last ? 11 : SPRING, r: i ? 1.0 : 1.35, yaw: a, tone: 0.6, snapped: last, capital: !last }); const [m, n] = compass(p, d, RP + 1.0); for (let h = 0; h < (last ? 11.4 : 21); h += 0.78) S.block(m, y + h + 0.39, n, 2.7 + 0.1 * (round(h / 0.78) % 2), 0.77, 2.2, a, 0.48 * S.R(0.86, 1.1), { b: 0.05 }); }
  KIND.forEach((kind, i) => {
    const e = chord(c, p, PIERS[i], PIERS[i + 1], RP), L = e.L, o = { y, w: L - 3.4, spring: SPRING, q: 0.74, v: 0.35 }, great = within(o.w, SPRING, 0.74, 0.9), end = i === KIND.length - 1, rough = broken(-1, 1.2, 141 + i, 1.4), ruin = (u) => { const b = bearing(...e.at(u)); return y + 20.6 - max(0, b - 17) * 0.62 + rough(u); }, 
      // the next storey stood on it: here and there some courses of that are left, high beside the piers, and in other places the wall has come down to the vault
      tooth = broken(-0.5, 1.5, 211 + i, 1.15), notch = 0.9 * sin(i * 2.4), crest = end ? ruin : (u) => { const k = abs(2 * u) / L, high = PIERS[i] > -90 ? 1 : 0.35; return y + 20.5 + high * (4.6 * max(0, k - 0.42 + 0.16 * sin(u * 0.9 + i * 2)) + notch * (1 - k) + tooth(u)) + (1 - high) * 0.9; };
    if (kind === 'door') { const q = { u: 0, y, w: 4.2, spring: 6, q: 0.56, v: 0.3 }, open = within(4.2, 6, 0.56, 0.8); wall(S, e, { y, v: 0.3, d: 1.5, tone: 0.5, top: y + SPRING - 0.4, hole: (u, h) => open(u, h - y) }); arch(S, e, { ...q, orders: 3, t: 0.36, deep: 2.2, tone: 0.62 }); jambs(S, e, { ...q, orders: 3, t: 0.36, deep: 2.2, tone: 0.6 }); wall(S, e, { from: -3.4, to: 3.4, y, v: 2.4, d: 0.7, tone: 0.22, top: y + 9.4 }); wall(S, e, { from: -3.6, to: 3.6, y, v: 3.0, d: 0.5, tone: 0.46, top: y + 9.8 }); rubble(S, ...e.at(0, 1.2), 3.6, 1.8, 2.4, y, { yaw: e.yaw, n: 16, tone: 0.42 }); }
    if (kind === 'saints') { const U = i === 5 ? [-2.35, 2.35] : [-2.2, 2.2], q = { w: 2.6, spring: 6.4, q: 0.5 }, holes = U.map((u) => nicheHole(u, q)); wall(S, e, { y, v: 0.3, d: 1.5, tone: 0.52, top: y + SPRING - 0.4, hole: (u, h) => holes.some((f_) => f_(u, h - y)) }); U.forEach((u, j) => niche(c, S, X, B, e, { ...q, u, v: 0.3, k: 1.24, plinth: 1.75, tone: 0.58, turn: (j ? 1 : -1) * 0.1, who: i === 5 ? 'pray' : (i + j) % 2 ? 'pray' : 'bowl' })); S.along(e, -0.35, y + 10.4, 0.26, 0.5, { tone: 0.64, L: L - 1.6 }); }
    if (kind === 'arcade') { const m = 3, w = (L - 2.4) / m, a = { y, w: w - 0.9, spring: 4.6, q: 0.5, v: 0.3 }, open = within(a.w, 4.6, 0.5, 0.2); for (let j = 0; j < m; j++) { const u = (j + 0.5 - m / 2) * w; arch(S, e, { ...a, u, orders: 1, t: 0.3, deep: 1.0, tone: 0.64 }); if (j) { const [x, z] = e.at(u - w / 2, 0.3); pier(S, x, z, { y, h: 4.7, r: 0.36, yaw: e.yaw, tone: 0.66 }); } } for (const s of SIDES) { const [x, z] = e.at(s * (m * w) / 2, 0.3); pier(S, x, z, { y, h: 4.7, r: 0.3, yaw: e.yaw, tone: 0.62 }); }
      wall(S, e, { y: y + 4.72, v: 0.3, d: 1.0, tone: 0.54, top: ((q) => (u) => y + 9.6 + 0.14 * u * u * 0.5 + q(u))(broken(-1.2, 1.4, 149, 0.9)), hole: (u, h) => { const k = Math.floor(u / w + m / 2), b = (k + 0.5 - m / 2) * w; return k >= 0 && k < m && open(u - b, h - y); } }); S.along(e, -0.15, y + 7.0, 0.22, 0.9, { tone: 0.66, L: L - 1.6 }); const g = c.part(e, -L / 2 + 1.4, L / 2 - 1.4); g.y = y; S.rail(g, { y, h: 1.15, v: 0.3, tone: 0.62 }); c.solid(...e.at(0, 0.3), L / 2, 0.4, e.yaw, { y, h: 2 }); }
    if (kind === 'lancet') { const q = { u: 0.6 * sign(e, p), y: y + 2.4, w: 1.7, spring: 3.6, q: 0.86, v: 0.3 }, open = within(1.7, 6, 0.86, 0.3); wall(S, e, { y, v: 0.3, d: 1.6, tone: 0.5, top: (u) => min(y + SPRING - 0.4, ruin(u)), hole: (u, h) => h > y + 2.4 && open(u - q.u, h - y) }); arch(S, e, { ...q, orders: 2, t: 0.26, deep: 1.9, tone: 0.62 }); jambs(S, e, { ...q, orders: 2, t: 0.26, deep: 1.9, tone: 0.6 }); shelf(c, X, e, q.u, -0.1, y + 2.42, 1.6, { n: 6 }); wall(S, e, { from: q.u - 1.4, to: q.u + 1.4, y, v: 1.3, d: 0.5, tone: 0.3, top: y + 8.4 }); }
    // the ledge at the height of the capitals, and over it the great arch of the bay. In some of them two smaller ones stand
    if (kind !== 'way' && kind !== 'arcade') for (const [h, t, d] of [[SPRING - 0.75, 0.26, 2.0], [SPRING - 0.49, 0.2, 2.5], [SPRING - 0.29, 0.28, 2.2]]) S.along(e, 0.25, y + h, t, d, { tone: 0.62, piece: 1.9 });
    const twin = kind === 'door' || i === 1 || i === 5, T0 = { w: 2.5, spring: 3.0, q: 0.56 }, two = within(2.5, 3.0, 0.56, 0.2); arch(S, e, { ...o, orders: 3, t: 0.42, deep: 2.0, tone: 0.6, ...(end && { whole: [1, 1] }) }); wall(S, e, { y: y + SPRING, v: 0.45, d: 1.3, tone: 0.5, top: crest, hole: (u, h) => (twin ? SIDES.some((s) => two(u - s * 1.62, h - y - SPRING)) : great(u, h - y)) });
    if (twin) for (const s of SIDES) { const q = { ...T0, y: y + SPRING - 0.02, u: s * 1.62, v: 0.4 }; arch(S, e, { ...q, orders: 1, t: 0.28, deep: 1.4, tone: 0.66 }); jambs(S, e, { ...q, orders: 1, t: 0.28, deep: 1.4, tone: 0.64 }); }
    if (kind !== 'way' && kind !== 'arcade') for (const u of [-L * 0.27, L * 0.24]) shelf(c, X, e, u, -0.95, y + SPRING, 1.9, { n: 4, size: 1.35, drip: 1.6 });
    // a slack chain from pier to pier
    if (kind === 'saints' || kind === 'arcade') { const a = compass(p, PIERS[i] + 1.6, RP - 1.62), b = compass(p, PIERS[i + 1] - 1.6, RP - 1.62); for (const [q, d] of [[a, PIERS[i] + 1.6], [b, PIERS[i + 1] - 1.6]]) { const [m, l] = compass(p, d, RP - 1.4); S.part('ring', () => { S.block(m, y + SPRING - 1.04, l, 0.13, 0.13, 0.75, -(d * PI) / 180, [0.2, 0.165, 0.13], { b: 0.02 }); S.block(...[q[0], y + SPRING - 1.04, q[1]], 0.3, 0.3, 0.1, -(d * PI) / 180, [0.24, 0.2, 0.16], { b: 0.03 }); }); } links(S, [a[0], y + SPRING - 1.1, a[1]], [b[0], y + SPRING - 1.1, b[1]], 1.7, 0.4, [0.2, 0.165, 0.13]); }
  });
  for (const [i, d] of [[1, 1], [3, -1], [5, 1], [6, 1]]) { const e = chord(c, p, PIERS[i] - 2, PIERS[i] + 2, RP - 1.4); oilLamp(c, S, B, e, { u: 0, v: -0.1, y: y + 8.6, out: 1.5, drop: 2.6, k: 1.25 }); void d; }
  /* the vault: ribs from every pier to one boss, and thin stone between them */
  const D = c.area('dome').S, boss = y + SPRING + PEAK, q8 = 0.8, up = (t) => { const u = 0.5 - t / 2; return sqrt(max(0, q8 * q8 - (u + q8 - 0.5) ** 2)) / sqrt(q8 * q8 - (q8 - 0.5) ** 2); }, foot = (d) => compass(p, d, RP - 0.7);
  // of the ribs that carried it, as much as one sees from above: each ends where it broke, over a stump of wall
  for (const [i, d] of PIERS.slice(1, -1).entries()) { const [x, z] = compass(p, d, RP + 1), h = [3.4, 5.6, 2.6, 6.4, 3.8, 1.6][i], a = -(d * PI) / 180; for (let j = 0, Y = 20.9; Y < 21 + h; j++, Y += 0.74) { const k = 1 - (Y - 21) / (h + 3.4); S.block(x + sin(j * 2.3 + i) * 0.1, y + Y + 0.37, z, 2.9 * k + 0.35 * sin(j * 2.9 + i), 0.73, 2.1, a + 0.02 * sin(j * 3), 0.52 * S.R(0.86, 1.12), { b: 0.07 }); } for (let j = 0; j < 5; j++) { const t = j / 5, [m, n] = compass(p, d, RP - 0.2 - t * 2.6 * (h / 5)); if (j > h - 0.6) break; S.block(m, y + 21 + 0.5 + j * 0.62, n, 1.0 - t * 0.25, 0.66, 1.3, a, 0.66 * S.R(0.9, 1.1), { b: 0.08, pitch: 0.5 }); } }
  for (const d of PIERS.slice(0, -1)) { const [x, z] = foot(d); rib(D, [x, y + SPRING, z], [2 * p.x - x, y + SPRING, 2 * p.z - z], { peak: boss, to: 0.5, n: 44, stub: true, w: 0.8, d: 0.95, q: q8, tone: 0.62 }); }
  D.part('boss', () => { D.add(turned([[0, -1.1], [0.3, -0.95], [0.24, -0.7], [0.7, -0.4], [1.15, -0.1], [1.2, 0.3], [0.9, 0.6], [0, 0.7]], 16), [p.x, boss - 0.1, p.z], { tone: 0.66 }); });
  for (let i = 0; i < PIERS.length - 2; i++) { const [a, b] = [foot(PIERS[i]), foot(PIERS[i + 1])], pos = [], n = 22, m = 10, P = (t, s) => { const x = a[0] + (b[0] - a[0]) * s, z = a[1] + (b[1] - a[1]) * s, g = sqrt(max(0, 1 - (2 * s - 1) ** 2)); return [x + (p.x - x) * t, y + SPRING + 0.3 + max(up(t) * PEAK, 7.4 * g), z + (p.z - z) * t]; }; for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const A = P(j / n, k / m), Q = P((j + 1) / n, k / m), C = P((j + 1) / n, (k + 1) / m), E = P(j / n, (k + 1) / m); pos.push(...A, ...C, ...Q, ...A, ...E, ...C); } web(D, pos, 0.56); }
  overhead(c, 'dome', y + SPRING + 3); c.calm.add('dome');
  { c.calm.add('crown'); const { wicks: lit = (c.w.wicks = []), halos: shine } = c.w, n = [lit.length, shine.length]; const { S: S1, X: X1 } = c.area('crown'); crown(c, S1, X1, [p.x, y + 12.2, p.z], 2.75, y + 17.2, boss - 1.0, { k: 1.45, main: 0.5, thin: 0.26, turn: 0.5, arms: 6, at: Array.from({ length: 10 }, (_, i) => (i / 10) * TAU + 0.2) });
    // it hangs from the dome, so it is there as long as the dome is: all of it, with its flames, or nothing
    const own = c.w.fit ? [] : [wicks(lit.splice(n[0]), c.w.time, true), halos(shine.splice(n[1]), c.w.time, true)]; for (const m of own) c.w.g.add(m);
    c.watching.push(({ cam }) => { const away = cam.position.y > y + SPRING + 3; for (const m of c.made.crown ?? []) m.layers.set(away ? CASTER : 0); for (const m of own) m.visible = !away; }); }
  /* the open side: a low balustrade, broken in places, under all the wax that has gone over it */
  const rim = c.edges(p.id).map((e) => ({ e, d: bearing(e.x, e.z) })).filter(({ d }) => (d > 44 && (d < 59 || d > 76)) || d < -140), tone = [0.6, 0.58, 0.56];
  for (const { e, d } of rim) { const gap = (d > 172 && d < 180) || (d > 84 && d < 92), h = 0.62, at = (u, v = 0) => e.at(u, v); S.ledge(e, { y: y + 0.1, v: 0.62, deep: 1.3, band: 0.42, tone }); S.under(e, { y: y - 0.7, v: 0.5, down: 7, tone: 0.44, h: 0.86, w: 1.5 }); c.crag(S, e, y - 5, 1); if (!gap) S.rail(e, { y: y + 0.06, h, tone, loose: true }); else { S.along(e, 0, y + 0.06, 0.12, 0.46, { tone }); for (const u of [-0.32, 0.3]) S.baluster(...((q) => [q[0], y + 0.16, q[1]])(at(u * e.L)), 0.34, tone); }
    for (const s of SIDES) { const [x, z] = at((s * e.L) / 2); if (gap ? c.once(x, z, 0.6) : c.once(x, z, 2.6)) S.post(x, z, { y: y - 0.02, h: 1.02, w: 0.62, yaw: e.yaw, tone }); } if (gap) { const [a, b] = [at(-e.L / 2 + 0.28), at(e.L / 2 - 0.28)]; links(S, [a[0], y + 0.86, a[1]], [b[0], y + 0.86, b[1]], 0.26, 0.17, [0.2, 0.17, 0.14]); }
    if (!gap && V() < 0.72) waxed(c, S, X, e, { top: 0.68, every: e.L * 0.8, big: 1.15, from: -e.L * 0.2, to: e.L * 0.2, lip: 0.62, floor: V() < 0.7 }); }
  for (const d of [100, 180, 157, 84]) { const { e } = rim.reduce((a, b) => (abs(a.d - d) < abs(b.d - d) ? a : b)); const [x, z] = e.at(0, 0.62); X.run(x, y + 0.12, z, e.n, 2.5, Array.from({ length: 12 }, (_, i) => [(i - 5.5) * 0.2, V() < 0.4 ? V(2, 3.8) : V(0.6, 1.6), V(0.07, 0.13)]), { deep: 1.0, out: 0.16, h: 0.08, skin: 0.1, wide: 0.13, join: 0.66, cap: 2.4 }); }
  // under it the wall of the crypt goes down with its buttresses, and arches lean on it from spires in the clouds
  for (const [d, r, top, k, at, to] of [[68, 33.5, 15.5, 1.15, 8.6, 12.4], [92, 32.5, 13.5, 1.1, -1, 4.4], [116, 33, 11, 1.05, -2, 4.2], [160, 36, -5, 0.9, -7, -3.4]]) { const [x, z] = compass(p, d, r), [a, b] = compass(p, d, 23.8), yaw = -(d * PI) / 180, inner = to > y ? 25.0 : 24.8; spire(S, x, z, { y0: -19, top, w: 2.5 * k, yaw, tone: 0.46 }); S.part('pier', () => { for (let h = 0; h < 11; h += 0.9) S.block(a, y - 1 - h - 0.45, b, 2.6, 0.89, 2.2 + h * 0.08, yaw, 0.42 * S.R(0.88, 1.1), { b: 0.06 }); }); const [m, n] = compass(p, d, r - 1.2 * k), [u, v] = compass(p, d, inner); flyer(S, [m, at, n], [u, to, v], { w: 1.05, tone: 0.48 }); c.rock(S, x, z, 5.6, -15, round(d) + 160, 1.4); if (to < y) { const [i, j] = compass(p, d, 24.8); links(S, [m, top - 3.4, n], [i, y - 1.6, j], 1.4, 0.34, [0.22, 0.2, 0.19]); } }
  for (const [d, r, top] of [[27, 36, 15.5], [2, 35.5, 14]]) { const [x, z] = compass(p, d, r), [m, n] = compass(p, d, r - 1.1), [u, v] = compass(p, d, 24.9); spire(S, x, z, { y0: -14, top, w: 2.4, yaw: -(d * PI) / 180, tone: 0.46 }); flyer(S, [m, top - 1.4, n], [u, y + 12.6, v], { w: 1.05, tone: 0.5 }); c.rock(S, x, z, 6, -10, round(d) + 190, 1.4); }
  { const [x, z] = compass(p, 41.4, RP + 0.5), a = (-41.4 * PI) / 180; for (let h = 0, k = 0; h < 13.5; h += 0.7, k++) S.block(x + sin(k * 2.1) * 0.12, y + h + 0.35, z, 1.5 * (1 - 0.028 * h) + 0.3 * sin(k * 2.7), 0.69, 1.7, a + 0.03 * sin(k * 3), 0.5 * S.R(0.86, 1.12), { b: 0.06 }); } // where the wall tore off
  /* the floor: a border, a broad ring with writing in it, four medallions, and age */
  S.part('paving', () => { for (const [r0, r1, n, t] of [[21.3, 22.4, 60, 0.6], [20.95, 21.2, 50, 0.34], [11.9, 12.2, 44, 0.36], [10.5, 11.85, 34, 0.62], [10.15, 10.45, 40, 0.36], [16.5, 16.8, 56, 0.42]]) course(S, p.x, y - 0.095, p.z, r0, r1, 0.108, n, { tone: t, nose: 0.01, wear: 0.003, seed: round(r0 * 5) }); for (let i = 0; i < 150; i++) { const a = (i / 150) * TAU; if (S.R() < 0.14) continue; S.block(p.x + sin(a) * 11.2, y + 0.012, p.z + cos(a) * 11.2, S.R(0.12, 0.3), 0.012, S.R(0.3, 0.62), a, 0.34, { b: 0.003, jit: 0.03 }); } });
  lampFloor(c, p.x, y, p.z, 10.3, 'taper');
  for (const d of [215, 146, 62, -62, 0]) { const [x, z] = compass(p, d, 16.6); c.mark('rose', x, z, 4.4, { y, yaw: d }); } hole(c, S, ...compass(p, 118, 17.6), 1.5, y); hole(c, S, ...compass(p, -150, 13.6), 1.2, y); for (const [d, r, k] of [[150, 19, 8], [100, 19, 8], [190, 15, 7], [-120, 16, 7], [30, 17, 6]]) c.mark('crack', ...compass(p, d, r), k, { y });
  /* fire */
  for (const id of ['west-side-lamp', 'east-side-lamp']) { const b = zone(c, id); brazier(c, B, b.x, b.y, y, { k: 1.08, yaw: 0.3 }); }
  for (const [d, r, n, k] of [[-120, 21, 8, 1.35], [-115, 20.2, 5, 1], [-121, 19.3, 3, 0.8], [-70, 20.9, 8, 1.4], [-65, 20, 5, 1], [-74.5, 20.1, 4, 0.9], [14, 20.8, 8, 1.35], [19.5, 20.4, 5, 1], [10, 19.8, 3, 0.8], [70, 20.4, 7, 1.3], [75, 20.6, 5, 1], [107, 20.8, 4, 1.1], [113.5, 20.6, 3, 0.9], [158, 20.6, 8, 1.35], [163, 20.3, 5, 1], [-166, 20.7, 6, 1.2]]) { cluster(c, X, ...compass(p, d, r), y, { n, size: k, wide: 0.9, pool: 0.75 }); }
  c.w.lamps.push([p.x - 3, y + 17.5, p.z - 5, 1.5, y, 0xffb878, 24]); altar(c, S, X, B, [p.x, p.z], y); for (const [d, h] of [[-95, 5], [-68, 7], [20, 8]]) wisp(c, ...((q) => [q[0], y + h, q[1]])(compass(p, d, 17)), 4, 9, 0.2, 0.1);
  // the walls on the west throw back the light of the great candle
  for (const [d, r, h, k] of [[-60, 16.5, 5, 3.6], [-94, 14.5, 9, 4.6], [-132, 16.5, 4.5, 3.6]]) { const [x, z] = compass(p, d, r); c.w.lamps.push([x, y + h, z, k, y, 0xffd6a4, 21]); cast(c, 'pool', x, y, z, 19, 17, { colour: 0x8a7458 }); }
  yard(c, { S }, p, { y, r0: 12.4, r1: 21, tone: 0.5, bands: [22, 68, 112, 158, 202, 248, 292, 338].map((a) => [a, 1.3]), fields: [[26, 64, 12.6, 16.3], [116, 154, 12.6, 16.3], [206, 244, 12.6, 16.3], [296, 334, 12.6, 16.3], [72, 108, 17, 21], [252, 288, 17, 21]], keep: (x, z) => [215, 146, 62, -62, 0].some((d) => ((q) => hypot(q[0] - x, q[1] - z) < 2.4)(compass(p, d, 16.6))) || [[118, 17.6], [-150, 13.6]].some(([d, r]) => ((q) => hypot(q[0] - x, q[1] - z) < 1.8)(compass(p, d, r))) });
  age(c, p, { each: 80, keep: [[p.x, p.z, 7]] }); c.rock(S, p.x, p.z, 25, y - 9, 151, 0.9); for (const d of [60, 100, 150, 190]) c.rock(S, ...compass(p, d, 13), 12, y - 10, 152 + d, 1.4);
}
const sign = (e, p) => ((e.at(1)[0] - e.at(-1)[0]) * (e.x - p.x) > 0 ? -1 : 1);

function sky(c, p, B) {
  const { S, X } = c.area('sky'), y = 7; void B; for (const e of c.edges(p.id)) { border(S, e, { y, tone: 0.6, w: 0.8 }); if (e.L > 5 && e.n[1] < -0.8) { // the pointed arch that frames the clouds
    c.sole(S, e, 2.2, { y, down: 5, more: 1.6 }); const o = { u: 0, y, w: 4.4, spring: 6, q: 1, v: 0.7 }, f_ = within(4.4, 6, 1, 0.7), q = broken(-0.8, 1, 171); arch(S, e, { ...o, orders: 3, t: 0.34, deep: 1.7, tone: 0.6 }); jambs(S, e, { ...o, orders: 3, t: 0.34, deep: 1.7, tone: 0.58 }); wall(S, e, { y, v: 0.7, d: 1.2, tone: 0.5, from: -e.L / 2 - 0.5, to: e.L / 2 + 0.5, top: (u) => y + 11.6 - abs(u) * 0.9 + q(u), hole: (u, h) => f_(u, h - y) }); S.rail(c.part(e, -2.2, 2.2), { y, h: 1.1, v: 0.7, tone: 0.62 }); continue; } plain(c, S, X, e, { posts: 5, down: 6, wax: cold(5) }); }
  put(c, 'hallLantern', p.x - 5, p.z - 4.4, 0, 1, y); ashes(c, X, [[p.x - 5.4, p.z + 3, 4], [p.x + 4.6, p.z + 4.6, 4]], y); graves(c, y, [[p.x - 1.4, p.z + 1, 0.4]]); rubble(S, p.x + 5, p.z + 1, 1.6, 2, 0.6, y, { n: 5, tone: 0.56 }); age(c, p, { each: 40 }); c.rock(S, p.x, p.z, 8.8, y - 5, 172, 1.6);
}
function threshold(c, p, B) {
  const { S, X } = c.area('threshold'), y = 7; for (const e of c.edges(p.id)) {
    if (e.n[1] > 0.3 || (e.n[0] > 0.9)) { border(S, e, { y, tone: 0.56, w: 0.8 }); plain(c, S, X, e, { posts: 5, wax: cold(5) }); continue; }
    if (north(e)) { c.crag(S, e, y - 0.8, 1); c.sole(S, e, 2.2, { y, down: 5 }); border(S, e, { y, tone: 0.56, w: 0.8 }); const o = { u: 0, y, w: 4.4, spring: 4.8, q: 0.8, v: 0.8 }, f_ = within(4.4, 4.8, 0.8, 0.9), q = broken(-0.7, 0.9, 181); arch(S, e, { ...o, orders: 3, t: 0.36, deep: 1.8, tone: 0.58 }); jambs(S, e, { ...o, orders: 3, t: 0.36, deep: 1.8, tone: 0.56 }); wall(S, e, { y, v: 0.9, d: 1.3, tone: 0.48, from: -e.L / 2 - 0.6, to: e.L / 2 + 0.6, top: (u) => y + 10.4 + q(u), hole: (u, h) => f_(u, h - y) }); for (let i = 0; i < 6; i++) { const [a, b] = e.at(0, 2.8 + i * 1.7); S.block(a, y - 0.6 + i * 0.3, b, 4.6, 1.2, 1.8, 0, 0.5, { b: 0.06 }); S.block(a, y - 2 + i * 0.3, b, 4, 1.7, 1.8, 0, 0.36, { b: 0.1 }); if (i < 4) for (let q = 0; q < 3; q++) S.block(a, y - 3.2 + i * 0.3 - q * 0.8, b, 3.7 - q * 0.3, 0.82, 1.8, 0, 0.36 * S.R(0.85, 1.1), { b: 0.07 }); if (i > 3) for (let q = 0; q < 14; q++) S.block(a, y - 2.6 + i * 0.3 - q * 0.8, b, 3.5 - (q % 2) * 0.12, 0.79, 1.72, 0, 0.36 * S.R(0.85, 1.1), { b: 0.07 }); for (const s_ of SIDES) if (i < 4 + (s_ > 0)) S.block(a + s_ * 2.45, y + 0.1 + i * 0.3, b, 0.6, i === 3 ? 1.5 : 2.2, 1.72, 0, 0.5 * S.R(0.9, 1.1), { b: 0.07 }); } { const [a, b] = e.at(0, 12.6); for (let q = 0; q < 5; q++) S.block(a - 1.6 + q * 0.8, y + 0.7 - (q % 3) * 0.3, b - 0.4 + 0.5 * sin(q * 2.3), 0.78, 1.0 + 0.5 * (q % 2), 1.3 + 0.7 * sin(q * 1.7), 0.06 * q, 0.48, { b: 0.08, roll: 0.05 * (q - 2) }); } c.rock(S, ...e.at(0, 6), 5, y - 2.4, 182, 1.3); continue; }
    intact(c, S, X, e, { h1: 6.4, h2: 2, bay: 6.6, seed: 183 + round(e.x) });
  }
  const w = zone(c, 'rope-windlass'); windlass(c, S, B, w.x + 0.2, w.y, y, H - 0.1); for (const [x, z, r, n] of [[-25.4, -371.2, 0.5, 5], [-24.2, -372.2, 0.42, 3], [-26.4, -361, 0.5, 4], [-14.2, -371, 0.5, 5], [-13.4, -369.6, 0.4, 2], [-25.6, -358.4, 0.42, 3]]) { coil(B, x, y, z, { r, n, k: 0.09, tone: 0.34 }); c.solid(x, z, 0.55, 0.55, 0, { y, h: 0.9 }); }
 put(c, 'hallLantern', -16, -371.8, 0, 1, y); put(c, 'hallLantern', -25.4, -363, 0, 1, y); embers(c, X, [[-25.2, -369.2, 3, 0.9]], y); put(c, 'hallLantern', -24.4, -374 + 1.4, 0, 1, y); embers(c, X, [[-13, -361.6, 4]], y); course(S, p.x + 0.6, y - 0.095, p.z, 3.6, 4.4, 0.108, 20, { tone: 0.52, nose: 0.01, wear: 0.003 }); age(c, p, { each: 40 }); c.rock(S, p.x, p.z, 10.4, y - 5, 184, 1.4);
}

/* ---------- the ways between them ---------- */
const FEET = { 'ambulatory-to-pier': [[49.4, -122, 8, -6.8]], 'transept-to-pinnacle': [[36.8, -215.2, 7, -0.9], [42, -223, 7.4, 1.1], [48.6, -230.6, 5.4, 3]] }; // the rock that their arches stand on
function span(c, b, { side = () => 'rail', wax, tone = 0.54, deep = 7, ...more } = {}) {
  const { S, X } = c.area(b.id); c.paved(b, b.w < 3 ? 'dim' : 'warm'); for (const e of c.sides(b)) { if (e.slope) { c.banister(S, e, { tone }); continue; } if (e.L < 0.5) { S.under(e, { y: e.y - 0.1, v: 0, down: 3, tone: 0.4, h: 0.86, w: 1.5 }); continue; } if (side(e) === 'gone') { crumble(c, S, e, { tone: tone * 1.05, much: 0.4 }); continue; } parapet(c, S, X, e, { tone: COLD, down: 3, posts: 6.5, wax: wax ?? cold(8), ...more }); }
  if (b.w >= 2.4) arches(c, S, b, deep); for (const [m, n, r, h] of FEET[b.id] ?? []) c.rock(S, m, n, r, h, round(m * 3), 1.4); const [x, z] = [(b.A[0] + b.C[0]) / 2, (b.A[1] + b.C[1]) / 2], q = b.d, at = (t, f_) => [x + q[0] * t - q[1] * f_, z + q[1] * t + q[0] * f_]; if (b.s1 - b.s0 > 20 && b.w > 3.6) for (const [t, f_] of [[-5.5, b.w - 1.3], [6.4, 1.3 - b.w]]) { const [m, n] = at(t, f_), g = c.lay.ground(m, n); if (c.lay.shapeOf(m, n)?.id === b.id && !b.parts.some((P) => abs(P[3] - P[2]) > 0.1 && t + b.L / 2 > P[0] - 2 && t + b.L / 2 < P[1] + 2)) { rubble(S, m, n, 2, 1.3, 0.5, g, { n: 5, tone: 0.54, yaw: atan2(q[0], q[1]) }); dead(c, X, ...at(t + 2, f_ * 0.98), g, { n: 3 }); } }
}
const roads = {
  'choir-to-ambulatory': (c, b) => span(c, b, { side: (e) => (e.x > 28 ? 'gone' : 'rail') }), 'transept-to-pinnacle': (c, b) => span(c, b, { side: (e) => (e.y > 9 && e.n[0] > 0 ? 'gone' : 'rail') }),
  'cloister-to-taper': (c, b) => span(c, b, { tone: 0.58, wax: { every: 5.5 } }), 'pinnacle-to-taper': (c, b) => span(c, b, { wax: { every: 9 } }), 'taper-to-exit': (c, b) => span(c, b, { wax: { every: 9 } }), 'loft-to-kept': (c, b) => span(c, b, { wax: null }),
};
export const road = (c, b) => (roads[b.id] ?? span)(c, b);
const rooms = { 'pilgrims-porch': porch, 'extinguished-choir': choir, 'chandlers-loft': loft, 'kept-wick': kept, 'fallen-ambulatory': ambulatory, 'buttress-pier': bastion, 'snuffed-transept': transept, 'saints-cloister': saints, 'broken-pinnacle': pinnacle, 'last-taper': round_choir, 'sky-overlook': sky, 'winding-threshold': threshold };
export function room(c, p) { const B = craft(c); rooms[p.id](c, p, B); B.mesh(); }

/* ---------- past the edge ---------- */
export function beyond(c) {
  chests(c); c.base = 0; const { S } = c.area('islands'); minster(S, 101, 7, -424, 1.6, 201, [0.42, 0.5, 0.66]); minster(S, 76, 3, -436, 0.95, 205, [0.36, 0.43, 0.58]); minster(S, 124, 9, -432, 1.1, 207, [0.38, 0.45, 0.6]);
  // somebody still keeps a light in some of its windows
  if (!c.w.fit) for (const [u, h, v, k] of [[-6, 7, 5.6, 1], [-1.6, 7, 5.6, 1.2], [3, 6.4, 5.6, 1], [8, 7, 5.6, 1.1], [-1.6, 18, 4, 1.2], [-16, 12, 3.4, 1], [16, 9, 3.4, 0.9], [-16, 4, 3.4, 0.8]]) { S.block(101 + u, 7 + h, -424 + v, 0.75 * k, 2.3 * k, 0.3, 0, [0.9, 0.42, 0.12], { glow: true, b: 0.02 }); c.w.halos.push([101 + u, 7 + h, -424 + v + 1, 3.2 * k, 0x8a5020]); } minster(S, -58, -4, -444, 1.1, 211, [0.36, 0.43, 0.58]);
  for (const [x, h, z, a, o] of [[52, -8, -272, -0.9, { w: 10, h: 10, seed: 32 }], [-46, -5, -318, 0.9, { w: 12, h: 13, seed: 33 }], [58, -6, -350, -0.6, { w: 11, h: 11, seed: 31 }], [40, -7, -22, -0.8, { w: 12, h: 12, seed: 30 }], [-44, -6, -30, 0.8, { w: 12, h: 11, seed: 34 }], [-6, -6, -128, 0.1, { w: 11, h: 11, seed: 36 }], [6, -7, -238, 0.2, { w: 12, h: 11, seed: 37 }], [18, -4, -262, -0.2, { w: 9, h: 9, seed: 39 }]]) islet(c, S, x, h, z, a, o);
  for (const [x, h, z, w, t, o] of [[70, 0, -380, 120, 40, 0.5], [120, -6, -410, 130, 40, 0.55], [-70, 2, -400, 120, 46, 0.45], [30, -8, -372, 110, 34, 0.45], [150, 12, -470, 160, 60, 0.4]]) cloud(c, x, h, z, w, t, 0x6d7c92, o); mist(c, 0, FLOOR + 6, Z0 - 21, 40, 18, 0x8a5a30, 0.16);
}
