// The end of The Tithe Door, as painted: the forecourt round its bowl of fire, an arcade up a few long steps on either hand, the shut gate, and
// the tower of candles behind it. Left and right are the same building; s is the side. Places are metres in the world, from the plan.
import { T, TAU } from '../gfx.js';
import { H, SIDES } from './mason.js';
import { BRONZE, FRONT, boulder, carved, quarry, turned, turret } from './stone.js';
import { bank, chandler, crown, links } from './wax.js';
import { arch, broken, jambs, pier, rib, wall, within } from './gothic.js';
import { rubble } from './tithe-rooms.js';
import { cloud, mist, wisp } from './air.js';
import { age, border, hole, runner } from './ground.js';
import { column, islet, lying, statue } from './ruins.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round } = Math;
const FLOOR = 8, SIDE = 8.8, GATE = 9.2; // how high the forecourt, the arcades and the gate lie
const BOWL = -404, DOOR = -414, FACE = 33.2, SHUT = -445.9; // where the bowl, the side doors, the walls round them and the gate stand

// A strip of brass let into the floor, with an edge on either side and a mark cut into every length of it
export function brass(S, [x0, z0], [x1, z1], y, w = 0.6) {
  const L = hypot(x1 - x0, z1 - z0), yaw = atan2(x1 - x0, z1 - z0), n = max(1, round(L / 1.1)), d = [(x1 - x0) / L, (z1 - z0) / L], at = (t, u) => [x0 + d[0] * t + d[1] * u, z0 + d[1] * t - d[0] * u];
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * L, k = S.R(0.8, 1.15), [x, z] = at(t, 0); S.block(x, y + 0.004, z, w, 0.03, L / n - 0.02, yaw, [0.95 * k, 0.7 * k, 0.31 * k], { b: 0.004, jit: 0.04, size: 1.5 });
    for (const q of SIDES) { const [X, Z] = at(t, q * (w / 2 - 0.05)); S.block(X, y + 0.014, Z, 0.07, 0.036, L / n - 0.02, yaw, [1.5 * k, 1.14 * k, 0.52 * k], { b: 0.006, jit: 0.05 }); }
    const g = [0.3, 0.22, 0.11]; for (const q of [-0.27, 0.27]) { const [X, Z] = at(t + q * (L / n), 0); S.add(new T.TorusGeometry(w * 0.2, 0.014, 4, 10).rotateX(H), [X, y + 0.022, Z], { tone: g, jit: 0 }); } S.block(x, y + 0.012, z, 0.09, 0.03, 0.09, yaw + PI / 4, [0.9, 0.7, 0.34], { b: 0.004 });
  }
}

// Wax and candles along a balustrade whose rail is `top` above the floor. The wax runs over it, over the lip under it, and down
export function waxed(c, S, X, e, { top = 1.3, every = 4.4, out = 0.25, floor = true, big = 1, from = -e.L / 2 + 0.9, to = e.L / 2 - 0.9, lip = 0.62, burn = true } = {}) {
  const R = X.R, y = e.y;
  for (let u = from + R(0, every * 0.6); u < to; u += every * R(0.7, 1.35)) {
    const W = min(R(1.2, 2.3) * big, e.L * 0.6), spikes = () => { const L = []; for (let a = -W * 0.42; a < W * 0.42; a += R(0.16, 0.32)) L.push([a, R() < 0.24 ? R(1.1, 2.3) * big : R(0.3, 0.95), R(0.05, 0.085) * big]); return L; };
    const [x, z] = e.at(u, 0.2), n = 2 + (R(4) | 0); X.run(x, y + top + 0.02, z, e.n, W, spikes().map(([a, l, r]) => [a, l * 0.6, r]), { deep: 0.42, out: 0.09, h: 0.16, skin: 0.06, wide: 0.1, join: 0.62, cap: 1 });
    for (let i = 0; i < n; i++) { const [p, q] = e.at(u + R(-0.4, 0.4) * W, R(-0.1, 0.12)), r = R(0.065, 0.12) * big; X.candle(p, y + top, q, r, r * R(3, 7.5), { burn }); }
    if (lip) { const [p, q] = e.at(u + R(-0.4, 0.4), lip); X.run(p, y + 0.14, q, e.n, W * 1.25, spikes(), { deep: 0.6, out: 0.12, h: 0.06, skin: 0.08, wide: 0.1, join: 0.62, cap: 1.5 }); }
    if (floor) cluster(c, X, ...e.at(u + R(-0.6, 0.6), -R(0.65, 0.95)), y, { n: 3 + (R(4) | 0), size: big, burn });
  }
}
// candles on the floor in the wax that has run out of them
export function cluster(c, X, x, z, y, { n = 4, size = 1, wide = 0.75, tall = 1, pool = 1, burn = true } = {}) {
  const R = X.R; if (pool) { c.spill(x, z, pool * size * R(0.85, 1.2), y - c.base); if (n > 5) c.spill(x + R(-0.8, 0.8), z + R(-0.8, 0.8), pool * size * 0.9, y - c.base); }
  const put = []; for (let i = 0; i < n * 3 && put.length < n; i++) { const a = R(TAU), d = wide * size * Math.sqrt(R()), p = [x + sin(a) * d, z + cos(a) * d], r = R(0.085, 0.165) * size; if (put.some((q) => hypot(q[0] - p[0], q[1] - p[1]) < q[2] + r + 0.04)) continue; put.push([...p, r]); X.candle(p[0], y + 0.01, p[1], r, r * R(2.4, 7) * tall, { burn }); }
}
// the balustrade of the forecourt: a lip with a band of bronze leaves under it, balusters, and square posts
export function parapet(c, S, X, e, { tone = FRONT, h = 1.3, down = 3.4, posts = 6.5, wax = {}, y = e.y } = {}) {
  S.ledge(e, { y: y + 0.12, v: 0.62, deep: 1.3, band: 0.5, tone }); S.under(e, { y: y - 0.72, v: 0.5, down: Math.min(down, 3.4), tone: 0.5, h: 0.8, w: 1.5 }); if (e.L > 2.4) c.crag(S, e, y); S.rail(e, { y: y + 0.08, h, tone });
  const n = max(1, round(e.L / posts)); for (let i = 0; i <= n; i++) { const [x, z] = e.at((i / n - 0.5) * e.L); c.newel(S, x, z, { y: y - 0.02, h: h + 0.52, w: 0.78, yaw: e.yaw, tone }); }
  if (wax) waxed(c, S, X, { ...e, y }, { top: h + 0.08, ...wax });
}

// Who comes from the south sees the rock under these floors. Between its boulders stand the buttresses that hold them up, each with its set-offs, and no two as deep
function footed(S, e, y) {
  if (e.n[1] < 0.3 || e.L < 5) return; const R = S.R, n = max(1, round(e.L / 7.5)); S.part('adrift', () => { for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * e.L + R(-1, 1), deep = R(7, 15), W = R(1.9, 2.7); for (let h = 0, j = 0; h < deep; h += 0.72, j++) { const k = h < deep * 0.3 ? 0 : h < deep * 0.65 ? 1 : 2, v = 1.9 + k * 0.7, [x, z] = e.at(u, v); for (const q of SIDES) { const f = W * (0.25 + (j % 2 ? 0.05 * q : -0.05 * q)); S.block(x + e.t[0] * q * f, y - 1.5 - h, z + e.t[1] * q * f, W * (0.5 - (j % 2 ? 0.1 * q : -0.1 * q)) - 0.02, 0.7, 2.6, e.yaw, 0.62 * R(0.86, 1.1), { b: 0.05, jit: 0.1 }); } if (k && h - 0.72 < deep * (k === 1 ? 0.3 : 0.65)) S.block(x, y - 1.1 - h, z, W + 0.24, 0.24, 2.8, e.yaw, 0.84, { b: 0.05 });} } });
}

/* ---------- the forecourt ---------- */
export function forecourt(c, p) {
  const { S, X } = c.area('court');
  for (const e of c.edges(p.id)) {
    if (e.n[1] < -0.9 && e.z < -425) { // under the balustrade before the gate
      S.along(e, -0.02, FLOOR - 0.04, 0.28, 0.7, { tone: 0.7 }); for (const [y, h, n] of [[0.24, 0.5, 1.6], [0.74, 0.44, 1.3]]) S.along(e, 0.1, FLOOR + y, h, 0.7, { piece: n, tone: 0.56 }); S.along(e, 0.06, GATE - 0.06, 0.18, 0.9, { tone: 0.78 });
      const q = { ...e, y: GATE }; S.rail(q, { y: GATE + 0.1, h: 1.3, v: 0.06, tone: 0.72 }); for (const u of [-0.5, -0.17, 0.17, 0.5]) { const [x, z] = e.at(u * (e.L - 0.7), 0.06); S.post(x, z, { y: GATE - 0.1, h: 1.95, w: 0.8, yaw: e.yaw, tone: 0.72 }); }
      waxed(c, S, X, q, { top: 1.38, every: 4.6, floor: false, lip: 0 }); for (let u = -e.L / 2 + 1; u < e.L / 2 - 0.6; u += X.R(3.6, 5.4)) cluster(c, X, ...e.at(u, -0.75), FLOOR, { n: 4 }); continue;
    }
    parapet(c, S, X, e, { wax: { every: 5.8, big: 1.15 } }); footed(S, e, FLOOR);
  }
  brass(S, [0, -384], [0, BOWL + 2.4], FLOOR); brass(S, [0, BOWL - 2.4], [0, -429.6], FLOOR); for (const s of SIDES) brass(S, [s * 2.4, BOWL], [s * 15, BOWL], FLOOR, 0.5);
  bowl(c, S);
  // The floor closes up to the steps on either side and to those before the gate, and goes on under them
  { const D = (...Q) => c.deck(Q.map(([x, z]) => [x, FLOOR - 0.008, z]), 'warm'); for (const s of SIDES) { D([s * 15.4, -396.4], [s * 19.2, -396.4], [s * 19.2, -434.6], [s * 15.4, -434.6]); D([s * 4.6, -429.8], [s * 9, -429.8], [s * 9, -436.4], [s * 4.6, -436.4]);
      const f = c.edge([s * 15.2, -396.4], [s * 19.9, -396.4], [0, -1], { y: FLOOR }); c.crag(S, f, FLOOR - 0.6, 0.8); S.under(f, { y: FLOOR - 0.02, v: 0.3, down: 3.4, tone: 0.5, h: 0.8, w: 1.5 }); S.rail(f, { y: FLOOR + 0.08, h: 1.3, tone: FRONT, loose: true }); for (const u of [-1.9, 1.9]) { const [x, z] = f.at(u); if (c.once(x, z, 1.5)) S.post(x, z, { y: FLOOR - 0.02, h: 1.95, w: 0.8, tone: FRONT }); }
      // the cheeks of both flights
      for (let i = 0; i < 6; i++) { const z = -430.4 - i, h = (GATE - FLOOR) * min(1, (i + 1) / 6); S.block(s * 6.05, FLOOR + h / 2 - 0.02, z, 1.0, h, 1.02, 0, 0.56); } for (const z of [-398.6, -428.6]) S.block(s * 17.3, FLOOR + 0.38, z, 3.4, 0.78, 1.1, 0, 0.56, { b: 0.05 }); } }
  // Quiet stone for a fight: a border, a ring of long slabs round the fire, and age. What has fallen lies at the edges
  for (const e of c.edges(p.id)) border(S, e, { y: FLOOR, tone: 0.66 }); c.mark('rose', 0, BOWL, 15, { y: FLOOR, yaw: 0 });
  S.part('paving', () => { for (const [r, d, t, n] of [[8.1, 1.0, 0.6, 26], [13.6, 1.1, 0.64, 38]]) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, x = sin(a) * r, z = BOWL + cos(a) * r; if (abs(x) < 0.9 || abs(z - BOWL) < 0.8 || c.lay.shapeOf(x, z) !== p) continue; S.block(x, FLOOR - 0.045, z, (TAU * r) / n - 0.03, 0.12, d, a, t * S.R(0.88, 1.1), { b: 0.02 }); } });
  for (const s of SIDES) { for (const z of [-394.6, -400.4]) c.mark('ledger', s * 10.2, z, 2.1, { y: FLOOR, yaw: 0 }); for (const z of [-422.2]) for (const x of [11]) c.mark('ledger', s * x, z, 2.1, { y: FLOOR, yaw: 0 });
    rubble(S, s * 13.6, -396.4, 2.6, 2, 0.8, FLOOR, { n: 7, tone: 0.6 }); rubble(S, s * 13.4, -427.8, 2.8, 1.8, 0.9, FLOOR, { n: 7, tone: 0.6 }); hole(c, S, s * 9.4, -424.4, 1.2, FLOOR); c.mark('crack', s * 10.6, -410, 7, { y: FLOOR }); }
  age(c, p, { each: 110, keep: [[0, BOWL, 8]] });
  for (const s of SIDES) { // where the bridge comes in, wax has run far out over the flags
    cluster(c, X, s * 5.6, -384.6, FLOOR, { n: 5, size: 1.3, pool: 1.3 }); c.spill(s * 4.6, -386, 1.5); cluster(c, X, s * 11.9, -391.2, FLOOR, { n: 5, size: 1.3, pool: 1.2 });
    cluster(c, X, s * 14.2, -428.4, FLOOR, { n: 5, size: 1.15, pool: 1.3 }); cluster(c, X, s * 7.6, -428.8, FLOOR, { n: 4, size: 1.1, pool: 1.3 });
  }
  // the island under it
  c.rock(S, 0, -409, 21, FLOOR - 6, 31, 0.9); for (const s of SIDES) { c.rock(S, s * 9, -396, 11, FLOOR - 7, 41 + s, 1.3); c.rock(S, s * 26, -412, 15, SIDE - 6, 51 + s, 1.0); }
}
function bowl(c, S) {
  if (c.has('hallTitheBowl')) { c.base = FLOOR; if (c.has('hallTithePlate')) c.put('hallTithePlate', 0, BOWL, 0, 1); c.put('hallTitheBowl', 0, BOWL, 0, 1); c.base = 0; }
  const { w } = c, y = FLOOR + 1.42; c.base = 0;
  for (const [x, z, h, k] of [[0.03, 0, 0.1, 1.5], [-0.42, 0.16, 0, 1.2], [0.44, 0.14, 0, 1.25], [0.06, 0.46, -0.05, 1.05], [-0.8, 0.05, -0.06, 0.95], [0.82, 0, -0.06, 0.95], [-0.2, -0.55, 0, 1.05], [0.56, 0.62, -0.1, 0.8], [-0.6, 0.62, -0.1, 0.8]]) (w.flames ??= []).push([x, y + h, BOWL + z, k]);
  c.base = FLOOR; c.lamp(0, 2.6, BOWL, 1.7, 0xffb765, 11); c.halo(0, 2.0, BOWL, 3.0, 0xffc878); c.halo(0, 1.9, BOWL + 0.4, 1.9, 0xfff0c0); c.halo(0, 1.8, BOWL + 0.6, 1.2, 0xfff6dc); c.base = 0;
}

/* ---------- the arcades ---------- */
export function terrace(c, p) {
  const s = p.x < 0 ? -1 : 1, V = (a) => s * a, id = 'arcade' + s, { S, X } = c.area(id), face = -s * H, K = 1.35;
  const run = (a, b) => c.edge([V(a[0]), a[1]], [V(b[0]), b[1]], [-s, 0], { y: SIDE });
  for (const e of c.edges(p.id)) {
    if (abs(e.n[0]) > 0.95 && abs(e.x) > 31) { // the long wall stands on this side. Only its free arch, at the near end, has a balustrade
      const lo = max(min(e.a[1], e.b[1]), -407.6), hi = max(e.a[1], e.b[1]); if (hi > lo + 1) parapet(c, S, X, c.edge([e.x, lo], [e.x, hi], [-s, 0], { y: SIDE }), { wax: { every: 5.4 } });
      S.under(e, { y: SIDE - 0.2, v: 1.4, down: 4, tone: 0.5, h: 0.8, w: 1.5 }); c.crag(S, e, SIDE - 0.6, 1.25); continue;
    }
    if (e.n[1] < -0.9) { S.along(e, 0, SIDE - 0.2, 0.26, 0.6, { tone: 0.66 }); if (e.L > 3) S.rail(e, { y: SIDE + 0.04, h: 1.25, v: 0.1, tone: 0.66, loose: true }); continue; }
    if (abs(e.n[0]) > 0.95) { S.along(e, 0.02, SIDE - 0.3, 0.36, 0.7, { tone: 0.66 }); S.rail(e, { y: SIDE + 0.04, h: 1.2, tone: FRONT }); for (const u of [-0.5, 0.5]) { const [x, z] = e.at(u * (e.L - 0.5)); if (c.once(x, z, 1.2)) S.post(x, z, { y: SIDE, h: 1.75, w: 0.7, yaw: e.yaw, tone: FRONT }); } continue; }
    parapet(c, S, X, e, { wax: { every: 5.6, big: 1.1 } }); footed(S, e, SIDE);
  }
  { const D = (...Q) => c.deck(Q.map(([x, z]) => [V(x), SIDE - 0.008, z]), 'warm'); D([19, -433.9], [34.8, -433.9], [34.8, -437.4], [19, -437.4]); D([32.9, -391.8], [35.2, -391.8], [35.2, -437.4], [32.9, -437.4]);
    for (const f of [c.edge([V(19), -437.4], [V(35.2), -437.4], [0, 1], { y: SIDE }), c.edge([V(35.2), -391.8], [V(35.2), -437.4], [-s, 0], { y: SIDE }), c.edge([V(33), -391.8], [V(35.2), -391.8], [0, -1], { y: SIDE })]) S.under(f, { y: SIDE - 0.02, v: 0.05, down: 4, tone: 0.46, h: 0.8, w: 1.5 });
    // and nobody walks into the wall, but for its door
    for (const [z0, z1] of [[-435, DOOR - 2.6], [DOOR + 2.6, -396.6]]) c.lay.block([[V(31.4), z0], [V(31.4), z1], [V(33.6), z1], [V(33.6), z0]]); c.solid(V(21), -426.5, 3.1, 4.4, 0, { y: SIDE, h: 9 }); c.solid(V(24), -425.5, 1.8, 1.4, 0, { y: SIDE, h: 2 }); c.solid(V(19.6), -431, 1.9, 5, 0, { y: SIDE, h: 9 }); }
  for (const e of c.edges(p.id)) border(S, e, { y: SIDE, tone: 0.62 }); runner(S, [V(20.9), DOOR], [V(31.6), DOOR], 4.2, SIDE, { tone: 0.6 }); for (const [x, z] of [[28.6, -407.2], [28.2, -399.6]]) c.mark('ledger', V(x), z, 2.1, { y: SIDE, yaw: 0 });
  // what has come down from the wall lies along its foot
  rubble(S, V(29.7), -423.6, 2.6, 2.2, 1.2, SIDE, { n: 10, tone: 0.56 }); rubble(S, V(29.4), -396, 2.6, 2, 0.8, SIDE, { n: 7, tone: 0.56 }); column(c, S, V(30.4), -429.6, s * 0.08, SIDE, { n: 3, r: 0.75, tone: 0.56 }); hole(c, S, V(26.2), -418.4, 1.3, SIDE); hole(c, S, V(22.4), -406.4, 1.1, SIDE);
  statue(c, S, 'hallSoulSaint', V(21.9), -432.4, SIDE, 0, { k: 1.1, tone: 0.56 }); c.put('hallHeapBig', V(20.8), -401.6, 0.4, 1, SIDE - c.base); age(c, p, { each: 60 });
  // the wall: a free arch over the drop, the deep door with its leaf standing open, and an arch to the north of it
  c.base = SIDE;
  c.put('hallTitheDoor', V(FACE), DOOR, face, K); c.put('hallTitheArch', V(FACE), DOOR + 11.3, face, K); c.put('hallTitheArch', V(FACE), DOOR - 11.3, face, K);
  c.base = 0;
  { const q = new T.Shape(); q.moveTo(-1.64, 0); q.quadraticCurveTo(-1.45, 1.35, 0, 1.98); q.quadraticCurveTo(1.45, 1.35, 1.64, 0); q.closePath(); const g = new T.ShapeGeometry(q, 10), at = g.attributes.uv; for (let i = 0; i < at.count; i++) at.setXY(i, (at.getX(i) + 1.64) / 3.28, at.getY(i) / 1.98); const m = new T.Mesh(g, carved()); m.scale.setScalar(K); m.position.set(V(FACE), SIDE + 5.42 * K, DOOR); m.rotation.y = face; m.name = 'carving'; c.w.g.add(m); }
  leaf(S, V(FACE + 0.3), DOOR - 2.1, s, SIDE + 0.05, K);
  for (const z of [DOOR + 6.4, DOOR - 6.4]) c.put('hallCandelabra', V(30.7), z, face, 1.45, SIDE);
  for (const [x, z, n, k] of [[30.5, DOOR + 5, 5, 1.1], [30.7, DOOR - 5.2, 5, 1.1], [30.3, DOOR + 8.6, 4, 1], [30.5, DOOR - 9.4, 5, 1.1], [30.7, -394.4, 4, 1.1]]) cluster(c, X, V(x), z, SIDE, { n, size: k });
  // the arch to the north looks out over the drop: a balustrade in it, thick with wax
  { const e = run([FACE - 0.2, DOOR - 15.4], [FACE - 0.2, DOOR - 7.4]); S.rail(e, { y: SIDE, h: 1.5, tone: 0.62 }); waxed(c, S, X, e, { top: 1.5, every: 2.6, floor: true, lip: 0 }); }
  // On top of the wall the courses go up and down, a drum of a column still stands, and wax has run over the coping
  const top = SIDE + 11.4 * K - 0.02, crest = run([FACE, -429.8], [FACE, -398.6]), T0 = { y: top - 0.05, h: 0.5, w: 0.95, d: 1.3, tone: 0.5 };
  wall(S, crest, { ...T0, top: (u) => { const Z = crest.at(u)[1]; return Z > -402 ? top + 3.4 * min(1, (Z + 402) / 3) + broken(0, 0.6, 3 + s)(u) : Z < -416 ? top + 5.6 * min(1, (-416 - Z) / 5) + broken(0, 0.7, 5 + s)(u) : Z < -409.5 ? top + broken(0.4, 1.5, 7 + s)(u) : top; } });
  S.add(turned([[0, 0], [1.75, 0], [1.75, 0.16], [1.5, 0.3], [1.55, 0.42], [1.25, 0.55], [1.12, 0.7], [1.1, 2.7]], 20), [V(FACE), top, -406.4], { tone: 0.56 }); S.add(new T.CylinderGeometry(1.08, 1.12, 0.7, 20), [V(FACE), top + 2.9, -406.4], { tone: 0.7, r: [0.12, 0, s * 0.1] });
  for (const z of [-403.6, -409.2]) { const n = 4; for (let i = 0; i < n; i++) { const r = X.R(0.12, 0.2); X.candle(V(FACE - 0.9 + X.R(-0.3, 0.2)), top, z + X.R(-0.9, 0.9), r, r * X.R(3, 7)); } X.run(V(FACE - 1.45), top, z, [-s, 0], 2.9, Array.from({ length: 9 }, (_, i) => [(i - 4) * 0.31, X.R() < 0.3 ? X.R(1.8, 3.4) : X.R(0.6, 1.5), X.R(0.07, 0.12)]), { h: 0.18, deep: 0.9, out: 0.14, skin: 0.1, wide: 0.13, join: 0.62, cap: 1.6 }); }
  // the square tower on the corner, moved from where it was first painted
  moved(c, S, X, { x: V(FACE) - V(18.85) * K, y: SIDE - 0.6 * K, z: DOOR + 5 * K, k: K }, (S0) => turret(S0, s));
  // two of the lamps on the way to her, and nobody has lit them
  if (c.has('hallTitheLampUnlit')) c.put('hallTitheLampUnlit', V(27), -404, face, 1, SIDE);
  arcade(c, S, X, s); pillars(c, S, X, s); across(c, S, X, s);
  // two crowns of candles: one hangs over the edge in front, a small one in the free arch
  { // it hangs outside the balustrade from the last rib of a vault, and the pier under that rib stands on a rock of its own. None of it throws a shadow
    const { S: S1, X: X1 } = c.area('crown' + s), x = V(14), z = -385.6, px = V(24.8), P = FLOOR - 3; c.calm.add('crown' + s);
    boulder(S1, [px, P - 5.6, z], [5.4, 7.6, 4.6], 201 + s, [0.38, 0.4, 0.43]); boulder(S1, [px + s * 2.4, P - 3, z + 1.6], [3.4, 4.6, 3], 211 + s, [0.38, 0.4, 0.43], { detail: 6 }); S1.block(px, P - 0.6, z, 5.4, 1.3, 4.8, 0, 0.44, { b: 0.12 }); pier(S1, px, z, { y: P, h: 24, r: 1.35, tone: 0.5 });
    // the rest of that vault: the bay beyond the pier, its arch whole, the wall over it broken off towards the outside
    const qx = px + s * 11.4, bay = c.edge([px, z], [qx, z], [0, 1], { y: P }), o = { u: 0, y: P, w: 7.6, spring: 9.4, q: 0.8 }, open = within(o.w, o.spring, o.q, 0.8), rough = broken(-1, 1.2, 71 + s, 1.8);
    boulder(S1, [qx, P - 5.2, z], [5.2, 7, 4.4], 221 + s, [0.38, 0.4, 0.43]); boulder(S1, [px + s * 5.7, P - 5.4, z], [5.4, 5.4, 4], 231 + s, [0.38, 0.4, 0.43]); S1.block(px + s * 5.7, P - 0.62, z, 16.4, 1.26, 4.4, 0, 0.42, { b: 0.12 }); pier(S1, qx, z, { y: P, h: 17.4, r: 1.2, tone: 0.5, snapped: true, capital: false });
    arch(S1, bay, { ...o, orders: 3, t: 0.42, deep: 1.8, tone: 0.56 }); jambs(S1, bay, { ...o, orders: 3, t: 0.42, deep: 1.8, tone: 0.54 }); wall(S1, bay, { y: P, d: 1.4, tone: 0.46, top: (u) => { const k = (bay.at(u)[0] * s - 24.8) / 11.4; return P + 22.6 - 5.2 * max(0, k) + rough(u); }, hole: (u, q) => open(u, q - P) });
    const on = rib(S1, [px, P + 24, z], [px - s * 26, P + 24, z], { peak: P + 38, to: 0.5, n: 26, w: 1.5, d: 1.1, q: 0.8, tone: 0.54 }), top = on(10.8 / 26), low = broken(-0.7, 0.9, 91 + s, 1.3);
    S1.part('rib', () => { for (let i = 0, y = P + 24; y < P + 39; y += 0.66, i++) for (let j = -1; j < 9; j++) { const a = max(-1.1, (j + (i % 2) * 0.5) * 1.35), b = (j + 1 + (i % 2) * 0.5) * 1.35, m = (a + b) / 2, foot = m < 0 ? P + 24 : on(m / 26)[1] + 0.3; if (y + 0.66 < foot || y > P + 38.6 - 0.05 * m * m - (m > 6 ? (m - 6) * 0.3 : 0) + low(m)) continue; S1.block(px - s * m, y + 0.33, z, b - a - 0.014, 0.65, 1.15 + S1.R(-0.04, 0.04), 0, 0.5, { b: 0.05, jit: 0.13 }); } }); crown(c, S1, X1, [x, FLOOR + 14.4, z], 2.5, FLOOR + 19.8, top[1] - 0.5, { k: 1.55, main: 0.46, thin: 0.26 }); }
  crown(c, S, X, [V(FACE + 0.3), SIDE + 6.2, DOOR + 11.3], 0.95, SIDE + 8.6, SIDE + 11.8, { k: 1.5, cone: true, arms: 3, at: [-1.4, -0.4, 0.6, 1.7, 2.8, 3.9], main: 0.2, thin: 0.12 });
  crown(c, S, X, [V(26.6), SIDE + 7.6, -435.2], 0.95, SIDE + 10, SIDE + 16.25, { k: 1.5, cone: true, arms: 3, at: [-1.4, -0.4, 0.6, 1.7, 2.8, 3.9], main: 0.2, thin: 0.12 });
  c.w.lamps.push([V(29.9), SIDE + 3.2, DOOR + 5.6, 1.1, SIDE, 0xffb765, 8], [V(29.9), SIDE + 3.2, DOOR - 5.6, 1.1, SIDE, 0xffb765, 8]);
  // slack chains hold the island to the rocks round it
  for (const [a, b, sag] of [[[15.3, 6, -397], [23.4, 3.4, -388], 4], [[33, 6, -393], [41, -6, -384], 3]]) { S.part('adrift', () => boulder(S, [V(b[0] + 1.6), b[1] - 1.4, b[2] + 1], [2.6, 2.2, 2.2], round(b[0] * 3), [0.36, 0.38, 0.42], { detail: 6 })); links(S, [V(a[0]), a[1], a[2]], [V(b[0]), b[1], b[2]], sag, 0.62, [0.2, 0.18, 0.17]); }
}
// the leaf of a side door, open towards the drop
function leaf(S, X0, z, s, y0, K) {
  const W = 1.62 * K, WOOD = [0.21, 0.225, 0.25], p = (u, y, d, w, h, t, k = 1) => S.block(X0 + s * u, y0 + y * K, z + d, w, h * K, t, 0, WOOD.map((v) => v * k), { b: 0.02 });
  p(W / 2, 2.6, 0, W, 5.2, 0.14); for (const u of [0.1, W - 0.1]) p(u, 2.6, 0.1, 0.2, 5.2, 0.1, 1.35); for (const y of [0.12, 1.55, 1.95, 5.1]) p(W / 2, y, 0.1, W, 0.22, 0.1, 1.35); for (const f of [0.28, 0.5, 0.72]) p(W * f, 3.2, 0.1, 0.09, 2.4, 0.07, 1.2);
  for (const f of [0.28, 0.72]) for (const [y, q] of [[3.6, 0.24], [4.4, 0.36]]) S.add(new T.TorusGeometry(q, 0.045, 4, 14, PI), [X0 + s * W * f, y0 + y * K, z + 0.12], { tone: WOOD.map((v) => v * 1.5) }); S.add(new T.TorusGeometry(0.2, 0.05, 6, 14), [X0 + s * (W - 0.16), y0 + 2.5 * K, z + 0.24], { tone: BRONZE });
}
// Two storeys of arches run back from the cracked pier to the end of the gate. They stand past the floor, on a wall of their own
const NAVE = [[20.6, -425.5], [14.3, -446.7]], BAYS = 2;
function arcade(c, S, X, s) {
  const [a, b] = NAVE.map(([x, z]) => [s * x, z]), L = hypot(b[0] - a[0], b[1] - a[1]), k = L / BAYS / 7.2, inward = [-s * ((a[1] - b[1]) / L), ((a[0] - b[0]) * s) / L].map((v) => v), e = c.edge(a, b, [inward[0], inward[1]], { y: GATE });
  c.base = GATE; const yaw = e.yaw;
  for (let i = 0; i < BAYS; i++) { const u = ((i + 0.5) / BAYS - 0.5) * L, [x, z] = e.at(u); c.put('hallTitheNave', x, z, yaw, k); }
  for (let i = 0; i <= BAYS; i++) { const f = i / BAYS, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; if (i === BAYS) c.put('hallTitheHead', x, z, s < 0 ? 0 : PI, k); else { if (i === 0) c.base = SIDE; c.put('hallTithePier', x, z, yaw + (s < 0 ? PI / 2 : PI / 2), k); c.base = GATE; } }
  c.base = 0; S.under(e, { y: GATE, v: 1.5, down: 5, tone: 0.42, h: 0.8, w: 1.5 });
  // candles stand along the ledge between the storeys, and the wax hangs under them
  const y = GATE + 12.9 * k; for (let u = -L / 2 + 1.4; u < L / 2 - 1; u += X.R(1.5, 2.5)) { const [x, z] = e.at(u, -1.12 * k), n = 2 + (X.R(3) | 0); for (let i = 0; i < n; i++) { const [p, q] = e.at(u + X.R(-0.7, 0.7), -0.9 * k + X.R(-0.12, 0.12)), r = X.R(0.09, 0.15); X.candle(p, y, q, r, r * X.R(3, 7)); } X.run(x, y, z, [-e.n[0], -e.n[1]], X.R(1.3, 2.1), Array.from({ length: 7 }, (_, i) => [(i - 3) * 0.25, X.R() < 0.3 ? X.R(1.4, 2.6) : X.R(0.4, 1.1), X.R(0.06, 0.1)]), { h: 0.16, deep: 0.55, out: 0.1, skin: 0.08, wide: 0.11, join: 0.62, cap: 1.4 }); }
}
// the pier that has disappeared under its wax, and the stump that stands nearer
function pillars(c, S, X, s) {
  const x = s * 20.6, z = -425.5; poured(X, x, z, { y: SIDE, h: 12.5, r: 2.32, face: -s * 0.75, wide: 2.7, seed: s, low: 4.6 }); bank(X, x, SIDE, z + 2.2, 6.2, 4.0, 0.75, 15, { size: 0.17 }); bank(X, x - s * 1.7, SIDE - 0.7, z + 2.6, 5.2, 3.2, 0.8, 8, { size: 0.16 });
  for (const [a, b, k] of [[-2.6, 3.6, 1.5], [1.2, 4.2, 1.5], [-4.4, 2.4, 1.3]]) c.spill(x - s * a, z + b, k, SIDE); for (const [a, b, k] of [[3.4, 3.4, 1.6], [5.4, 1.6, 1.4], [4.6, 5.2, 1.3]]) c.spill(x - s * (a + 2.6), z + b, k, FLOOR);
  const X1 = s * 22.4, Z1 = -398.4, h = 3.4; pier(S, X1, Z1, { y: SIDE, h, r: 0.92, tone: 0.6, snapped: true, capital: false }); for (let i = 0; i < 4; i++) { const r = X.R(0.1, 0.16); X.candle(X1 + X.R(-0.5, 0.5), SIDE + h - 0.1, Z1 + X.R(-0.4, 0.5), r, r * X.R(3, 6)); } cluster(c, X, X1 + s * 2.4, Z1 - 0.9, SIDE, { n: 5, size: 1.1 });
}
// Wax that has come down a pier: thin and torn at the top, in folds further down, and wide where it reaches the floor
export function poured(X, x, z, { y = 0, h = 8, r = 1, face = 0, wide = 1.8, seed = 1, thick = 0.3, low = 1.5 } = {}) {
  const fold = (a, t) => 0.5 + 0.5 * sin(a * 7 + 1.3 * sin(t * 3 + seed) + seed * 2) * (0.6 + 0.4 * sin(a * 17 + seed)), tall = (a) => { const q = (a - face) / wide; return h * max(0.05, (1 - q * q) ** 0.6) * (0.62 + 0.26 * sin(a * 5 + seed * 3) + 0.12 * sin(a * 11 + seed)); };
  X.grid(26, 64, (t, u) => { const a = face + (u * 2 - 1) * wide, H0 = tall(a), up = H0 * (1 - t), foot = max(0, 1 - up / low), R = r - 0.1 + thick * (0.25 + 0.75 * t) * (0.35 + fold(a, up)) * (t < 0.04 ? 0.2 : 1) + 0.95 * foot ** 2.4 * (0.75 + 0.5 * fold(a * 0.7, 3)); return [x + sin(a) * R, y + max(0.02, up), z + cos(a) * R, 0.14 + 0.08 * sin(a * 5 + up) + 0.12 * foot]; });
  const skin = (a, up) => { const t = 1 - up / tall(a), foot = max(0, 1 - up / low); return r - 0.1 + thick * (0.25 + 0.75 * t) * (0.35 + fold(a, up)) + 0.95 * foot ** 2.4 * (0.75 + 0.5 * fold(a * 0.7, 3)); };
  for (let i = 0; i < 9; i++) { const a = face + X.R(-0.8, 0.8) * wide, top = tall(a) * X.R(0.7, 0.92), l = min(top - 0.3, X.R(1.2, 3.6)); if (l < 0.5) continue; X.strand(Array.from({ length: 9 }, (_, i) => { const k = i / 8, b = a + 0.03 * sin(k * 5), h = top - l * k, q = skin(b, h) + 0.01; return [x + sin(b) * q, y + h, z + cos(b) * q]; }), (k) => (0.05 + 0.06 * k) * (k > 0.95 ? 0.6 : 1), 0.2, 6); }
}
// Behind the arcade a wide arch crosses to the outer wall, over the foot of the back stair, and half an arch flies above it
function across(c, S, X, s) {
  const e = c.edge([s * 18.9, -435.2], [s * 33.6, -435.2], [0, 1], { y: SIDE }), o = { y: SIDE, w: 8.4, spring: 8.4, q: 0.72 }, f = c.edge([s * 21.3, -435.2], [s * 31.9, -435.2], [0, 1], { y: SIDE }), hole = within(o.w, o.spring, o.q, 0.8);
  arch(S, f, { ...o, orders: 3, t: 0.42, deep: 1.7, tone: 0.6 }); jambs(S, f, { ...o, orders: 3, t: 0.42, deep: 1.7, tone: 0.6 });
  wall(S, e, { y: SIDE, top: (u) => SIDE + 19.4 + broken(-0.6, 1.2, 9 + s)(u), hole: (u, y) => hole(e.at(u)[0] - s * 26.6, y - SIDE), d: 1.4, tone: 0.5 });
  rib(S, [s * 32.2, SIDE + 18.2, -435.2], [s * -1.8, SIDE + 18.2, -435.2], { peak: SIDE + 28.3, from: 0.0, to: 0.4, n: 26, w: 1.2, d: 1.1, tone: 0.54 });
  S.part('corbel', () => S.block(s * 32.2, SIDE + 17.8, -435.2, 2.4, 0.9, 1.9, 0, 0.56)); S.part('rib', () => { for (let i = 0; i < 10; i++) { const f = ((i + 0.5) / 10) * 0.78, x = 32.4 - 17 * f; S.block(s * x, SIDE + 21 + 8.6 * f, -435.2, 1.5, 0.42, 1.5, 0, 0.56, { roll: -s * 0.445, b: 0.04 }); } });
}
// Something that was built in other coordinates, set down where it belongs: k times as large, with its origin at (x, y, z)
export function moved(c, S, X, { x, y, z, k, flame = 1 }, build) {
  const parts = [], w = { g: { add: (m) => parts.push(m) }, wicks: [], halos: [], lamps: [], smokes: [] }, q = { w, base: 0, spill() {}, slack: () => {}, halo: (...a) => w.halos.push(a) }, S0 = quarry(q), X0 = chandler(q);
  build(S0, X0, q); S0.mesh(); X0.mesh(); const M = new T.Matrix4().makeScale(k, k, k).setPosition(x, y, z);
  for (const m of parts) { m.geometry.applyMatrix4(M); c.w.g.add(m); } const go = ([a, b, d, r, ...more]) => [a * k + x, b * k + y, d * k + z, r * k * flame, ...more];
  (c.w.wicks ??= []).push(...w.wicks.map(go)); c.w.halos.push(...w.halos.map(go)); return parts;
}

/* ---------- the gate ---------- */
export function gate(c, p) {
  const { S, X } = c.area('gate'), K = 1.21; c.base = GATE;
  c.put(c.has('hallTitheGateShut') ? 'hallTitheGateShut' : 'hallTitheGate', 0, SHUT, 0, 1.56); for (const s of SIDES) c.put('hallTitheScreen', s * 9.05, SHUT, 0, K); if (c.has('hallTitheLock')) c.put('hallTitheLock', 0, SHUT, 0, 1.56);
  c.base = 0;
  for (const s of SIDES) {
    const V = (a) => s * a, D = (y, ...Q) => c.deck(Q.map(([x, z]) => [V(x), y, z]), 'warm');
    // the floor beside the steps, out of reach behind its balustrade
    D(GATE - 0.01, [5.5, -430.2], [18.9, -430.2], [18.9, -436.4], [16.6, -453], [12.9, -453], [12.9, -436], [5.5, -436]); D(GATE - 0.012, [0, -445.6], [17.4, -445.6], [17.4, -457.4], [0, -457.4]);
    for (const h of [c.edge([V(17.4), -446], [V(17.4), -457.4], [-s, 0], { y: GATE }), c.edge([0, -457.4], [V(17.4), -457.4], [0, 1], { y: GATE })]) { S.under(h, { y: GATE - 0.02, v: 0.1, down: 4.4, tone: 0.42, h: 0.8, w: 1.5 }); c.crag(S, h, GATE - 1.6, 1.1); }
    // round the top of the steps
    const f = c.edge([V(5.9), -436.1], [V(13), -436.1], [0, -1], { y: GATE }); S.rail(f, { y: GATE + 0.02, h: 1.15, tone: 0.66 }); for (const u of [-0.5, 0.5]) { const [x, z] = f.at(u * f.L); S.post(x, z, { y: GATE, h: 1.65, w: 0.7, tone: 0.7 }); }
    for (const [x, z, l, lo, hi] of [[5.72, -435.2, 1.6, GATE - 0.1, GATE + 1.42], [5.66, -430.9, 1.5, FLOOR - 0.1, FLOOR + 1.5]]) { S.block(V(x), (lo + hi) / 2, z, 0.56, hi - lo, l, 0, 0.66, { b: 0.04 }); S.block(V(x), hi + 0.08, z, 0.72, 0.17, l, 0, 0.72, { b: 0.05 }); }
    const g = c.edge([V(13.1), -436.1], [V(13.1), -445], [-s, 0], { y: GATE }); S.rail(g, { y: GATE + 0.02, h: 1.15, tone: 0.62 }); waxed(c, S, X, g, { top: 1.17, every: 4.6, lip: 0 }); waxed(c, S, X, f, { top: 1.17, every: 4.6, lip: 0, floor: false });
    for (const [x, z, n] of [[8.2, -433.6, 5], [16.4, -433.2, 6], [6.6, -444.2, 5], [11, -443.8, 5], [2.6, -444.6, 3]]) cluster(c, X, V(x), z, GATE, { n, size: 1.05 });
    // and beyond the gate more steps, and banks of candles that light its tracery from behind
    for (let i = 0; i < 9; i++) { const q = c.edge([V(0), -447.4 - i * 0.42], [V(13), -447.4 - i * 0.42], [0, 1]); S.along(q, 0, GATE - 0.1 + i * 0.26, 0.3, 0.5, { tone: [0.3, 0.22, 0.15], piece: 2.8, b: 0.03, glow: true }); }
    S.block(V(6.5), GATE + 1.0, -453.6, 13, 2.06, 4.6, 0, 0.3, { b: 0.1 }); for (const [x, z, w, n] of [[3.0, -453.2, 5, 16], [8.6, -453.4, 6, 20], [14.6, -451.6, 4, 12]]) bank(X, V(x), x > 14 ? GATE : GATE + 2.0, z, w, 2.6, 1.3, n, { size: 0.2 });
    c.w.lamps.push([V(6), GATE + 5, -451, 1.3, GATE, 0xffa552, 12]); c.w.halos.push([V(5.5), GATE + 4.4, -454, 9, 0xff9a48], [V(10.5), GATE + 4, -454, 7, 0xff9a48]);
  }
  candles(c);
  // ruins and rock hide its foot
  S.part('adrift', () => { for (let i = 0; i < 30; i++) { const a = -1.9 + (i / 29) * 3.8, r = 33 + 3 * sin(i * 2.3), q = 9 + 2.2 * sin(i * 1.7), y = FLOOR - 11 + 3 * sin(i * 1.1) + 2 * sin(i * 2.9); boulder(S, [sin(a) * r * 1.3, y, TOWER[1] + cos(a) * r], [q * (1 + 0.3 * sin(i * 3.1)), q * (1.05 + 0.35 * sin(i * 4.3)), q], 300 + i, [0.3, 0.3, 0.32], { detail: 8 }); } });
  mist(c, 0, GATE + 5, -457, 40, 17, 0xa86a30, 0.4);
  c.rock(S, 0, -443, 17, GATE - 7, 61, 1.1);
}
export function gateSteps(c, b) { const { S, X } = c.area('gate'); c.paved(b); for (const e of c.sides(b)) if (e.slope) { c.banister(S, e, { under: false, h: 1.2, tone: 0.72 }); for (const t of [-0.32, 0.05, 0.38]) { const u = t * e.L, [x, z] = e.at(u, -0.5), y = e.y0 + (e.y1 - e.y0) * Math.ceil((t + 0.5) * 7) / 7; cluster(c, X, x, z, y, { n: 2, wide: 0.3, size: 0.9, pool: 0 }); } } }

export const arcadeSteps = (c, b) => c.paved(b);

/* ---------- past the gate ---------- */
// The tower of candles is the model of its own turnaround, with half an arch leaning on it from either side, at its own proportions.
// It is put up with the gate, as the models are set down before the horizon is drawn
const TOWER = [0, -522, 2.65];
function candles(c) {
  const [x, z, k] = TOWER, y = FLOOR - 4 * k; c.base = 0;
  c.put('lampTower', x, z, 0, k, y); for (const s of SIDES) { c.put('lampFlank', x + s * 4.85 * k, z, s > 0 ? 0 : PI, k, y); c.put('lampChandelier', x + s * 8.64 * k, z, 0, 0.5 * k, y + 7.86 * k); }
  c.far.push([x, z, 29]);
  // its own light on its wax
  for (const [a, h, d, r] of [[0, 24.4, 2.4, 9], [-1, 19.6, 3.4, 10], [1.6, 15.6, 4.6, 12], [-2.4, 12, 6, 13], [3.4, 9.4, 7.4, 13], [-4.4, 8, 8, 12], [0.4, 7, 9, 12]]) c.w.halos.push([x + a * k, y + h * k, z + d * k, r, 0xff9a48]);
}
export function beyond(c) {
  { const { S } = c.area('islands'); for (const [x, h, z, a, o] of [[-74, 2, -452, 0.7, { w: 13, h: 15, seed: 21 }], [78, 0, -448, -0.7, { w: 12, h: 13, seed: 22 }], [-30, -6, -480, 0.3, { w: 12, h: 12, seed: 23 }], [34, -4, -484, -0.3, { w: 13, h: 14, seed: 24, kind: 1 }], [-26, -8, -20, 0.8, { w: 12, h: 11, seed: 25 }], [30, -9, -30, -0.8, { w: 13, h: 12, seed: 26 }], [14, -7, -112, 0.1, { w: 12, h: 11, seed: 27 }], [-14, -9, -140, 0.4, { w: 10, h: 9, seed: 28, kind: 3 }], [-86, -4, -118, 1.0, { w: 11, h: 11, seed: 29 }], [-30, -10, -186, 0.5, { w: 9, h: 8, seed: 30 }]]) islet(c, S, x, h, z, a, o); }
  const { S } = c.area('gate'), y = FLOOR; c.base = 0;
  // the light of its candles in their own smoke
  for (const [x, h, z, w, t, col, o] of [[0, 34, -546, 84, 62, 0x94602f, 0.42], [0, 22, -494, 74, 26, 0x9a6a38, 0.3], [-14, 30, -482, 34, 26, 0xc08a60, 0.12], [15, 34, -482, 36, 30, 0xc08a60, 0.12]]) mist(c, x, h + y, z, w, t, col, o);
  wisp(c, 5, 92, -500, 26, 42, 0.42, -0.2); wisp(c, 14, 58, -492, 20, 30, 0.34, -0.3);
  for (const [x, h, z, w, t, o] of [[-92, 26, -560, 120, 60, 0.5], [104, 22, -556, 130, 64, 0.5], [-44, 0, -540, 120, 44, 0.45], [52, -2, -538, 120, 46, 0.45]]) cloud(c, x, h, z, w, t, 0x74808f, o);
  const R = c.R; for (const [x, h, z, r] of [[-66, 2, -388, 4.6], [-60, -5, -376, 2], [-73, -8, -404, 3], [67, 0, -386, 5.2], [60, -6, -374, 2.4], [76, 5, -398, 2.6], [-34, -9, -372, 3.6], [36, -10, -370, 4.4], [-82, 8, -430, 4], [84, 6, -434, 4.6]]) S.part('adrift', () => { boulder(S, [x, h, z], [r, r * 0.7, r * 0.8], (R(900) | 0) + 7, [0.36, 0.38, 0.42]); });
}
