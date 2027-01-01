// What the finished levels of the inner cathedral share: the floors, their edges, the ways between them and the ruins round about. A level
// brings its rooms (each a function of a Carver), how its floors look, and what lies round it.
import { mason } from '../mason.js';
import { closeArea } from '../pack.js';
import { age, border, fields } from '../ground.js';
import { islet, vaulted } from '../ruins.js';
import { cloud, mist } from '../air.js';
import { strongboxes } from '../waxworks/workshop.js';
import { arch, rise } from '../gothic.js';
import { masonry, parapet } from '../vigil/masonry.js';
import { workplan } from '../vigil/layout.js';
import { fitPlan, view } from '../cathedral.js';
import { Blocks, at, angle, len, lerp } from './blocks.js';
import { Carver } from './carver.js';
import { cloister } from './decks.js';
import { sprawl } from './ironwork.js';

const { abs, max, min, round, atan2 } = Math, SIDES = [-1, 1];
export function finished({ rooms, look, dress = {}, tone = { expo: 1.04, sat: 0.96 }, beyond, fit = (doc) => doc, open = {} }) {
  return {
    look, fitPlan: (doc) => fit(fitPlan(doc)), view: (lay) => { const { glow, ...v } = view(lay); void glow; return { ...v, tone }; },
    workshop(w) {
      const c = mason(w); c.plan = workplan(c); c.honey = true;
      // the wax stands in fewer, larger heaps, and what has set is dimmer than what burns
      c.plan.touch = (q) => { q.group = 1.6; const { grid } = q.X; q.X = { ...q.X, grid: (n, m, f, ...o) => grid(n, m, (...v) => { const p = f(...v); if (p[3] < 0.36) p[3] *= 0.74; return p; }, ...o) }; };
      return c;
    },
    room(c, p) {
      c.base = p.y; const { id } = p, q = c.plan.work(id), { S } = q, item = c.lay.items.get(id), k = new Carver(c, p, q), o = open[id] ?? {};
      if (item.clear) S.fit?.circles.push({ what: id, x: p.x, z: p.z, radius: item.clear / 2 });
      for (const e of c.edges(id)) {
        border(S, e, { w: p.outline.length > 14 ? 0.7 : 1.05, tone: 0.56 }); under(c, q, e); if (!o.bare?.(e)) parapet(q, e, { wax: o.wax ?? 0.5, gone: o.gone ?? 0.1, tone: 0.56 });
        if (e.L > 3) for (const [u] of c.modules(e.L, 12)) { const [x, z] = e.at(u, -2.6); c.rock(S, x, z, 5, p.y - 0.2, round(abs(x * 5 + z)) + 20, c.R(1.3, 2.2)); }
      }
      c.base = p.y; const R = min(p.bound, 30) * 0.62; S.part('adrift', () => c.rock(S, p.x, p.z, R, p.y - 1.2, round(abs(p.x)) + 5, 1.1));
      age(c, p, { each: 85, S, keep: item.clear ? [[p.x, p.z, item.clear * 0.3]] : [] }); strongboxes(c, p); rooms[id]?.(k, q, c, p); dress[id]?.(c, p, q); laidOut(c, p, S, open[id]?.floor); spills(k, q, c, p);
      k.flush(); c.plan.done(id); closeArea(c, id); closeArea(c, 'foot ' + id);
    },
    road(c, b) {
      c.base = 0; const q = c.plan.work(b.id), { S } = q, secret = b.way === 'secret', k = new Carver(c, { id: b.id, x: (b.A[0] + b.C[0]) / 2, z: (b.A[1] + b.C[1]) / 2 }, q, 0); c.paved(b, c.look[c.lay.P[b.b].id]);
      for (const e of c.sides(b)) { c.base = e.y; if (e.slope) c.banister(S, e, { h: 0.86, tone: 0.56 }); else { c.skirt(S, e, { down: 2.4 }); if (e.L > 1) border(S, e, { w: 0.6, tone: 0.54 }); if (!secret) parapet(q, e, { wax: 0.5, gone: 0.08 }); } }
      // it stands on arches that go down into the clouds
      c.base = 0; const L = b.s1 - b.s0, n = max(1, round(L / 11)), P = (t, u = 0) => [b.A[0] + b.d[0] * t + b.d[1] * u, b.A[1] + b.d[1] * t - b.d[0] * u], y0 = c.lay.ground(...P(b.s0 + 0.05)), y1 = c.lay.ground(...P(b.s1 - 0.05));
      if (L > 5) vaulted(c, S, b, { y0, y1, level: (t) => min(...[-1.3, 0, 1.3].map((d) => c.lay.ground(...P(max(b.s0 + 0.05, min(b.s1 - 0.05, t + d)))))), piers: Array.from({ length: n + 1 }, (_, i) => b.s0 + 0.4 + ((L - 0.8) * i) / n), deep: 9 + abs(y1 - y0) * 0.75 });
      for (let i = 0; i < L / 9; i++) { const [x, z] = P(b.s0 + c.R(L), c.R(-0.6, 0.6) * b.w); if (abs(y1 - y0) < 0.1) c.mark(i % 2 ? 'crack' : 'dust', x, z, c.R(2.5, 4.5), { y: y0 }); }
      const a = angle(b.A, b.C); if (!secret) for (const [t, s] of [[b.s0, 1], [b.s1, -1]]) S.fit?.approaches.push({ what: b.id, a: at(b.A, a, t - 3.25 * s), b: at(b.A, a, t + 4 * s), width: 3 });
      if (secret) { const u = at(b.A, a, b.s0 + 0.7), v = at(b.A, a, b.s1 - 1); for (const s of SIDES) { const m = at(lerp(u, v, 0.5), a, 0, s * (b.w + 0.78)); masonry(q, m[0], y0 - 0.65, m[1], len(u, v), 5.9, 1.5, -a, 0.42, { row: 0.62, long: 1.3 }); } }
      cloister(k, b); c.plan.done(b.id); closeArea(c, b.id);
    },
    beyond(c) { c.base = 0; for (const id of [...c.plan.jobs.keys()]) { c.plan.work(id); c.plan.done(id); closeArea(c, id); } beyond?.(c); },
  };
}

// The rooms stand on a row of deep arches: buttresses down into the cloud, and dark bays between them
function under(c, q, e) {
  const { S } = q; if (e.L < 5) { c.skirt(S, e, { down: 6 }); return; } c.skirt(S, e, { down: 4.4 }); const n = max(1, round(e.L / 6.6)), w = e.L / n;
  for (let i = 0; i <= n; i++) { const u = (i - n / 2) * w * (1 - 0.8 / e.L); S.part('pier', () => { for (const [d, h, W, D, v] of [[0.9, 5, 1.3, 1.1, 0.55], [5.9, 4.6, 1.6, 1.5, 0.5], [10.5, 5, 2.1, 2.1, 0.3]]) { const [x, z] = e.at(u, v); masonry(q, x, e.y - d - h, z, W, h, D, e.yaw, 0.36 - d * 0.012, { row: 1.25, long: 2 }); S.block(x, e.y - d + 0.02, z, W + 0.2, 0.3, D + 0.2, e.yaw, 0.44 - d * 0.012, { b: 0.06 }); } }); }
  for (let i = 0; i < n; i++) { const u = (i + 0.5 - n / 2) * w, span = w - 1.9; arch(S, e, { u, y: e.y - 9.6, w: span, spring: 9.2 - 2.1 - rise(span, 0.6), q: 0.6, orders: 2, t: 0.42, back: 0.2, deep: 1.1, v: 0.05, tone: 0.42, piece: 1, hood: false }); }
}
// The parts that the floor is laid in (ground.js), round the medallion that the room has. more: what a level wants otherwise, or null for none
function laidOut(c, p, S, more = {}) {
  if (!more) return; const near = (c.medals ?? []).filter(([x, z, , y]) => Math.abs(y - p.y) < 0.3 && c.lay.shapeOf(x, z) === p).sort((a, b) => b[2] - a[2])[0], big = p.bound > 20;
  if (!near && !big) return; fields(c, p, S, { centre: near ?? [p.x, p.z, 3], band: big ? 4 : 2.2, rays: big ? 8 : 6, ring: big ? 1 : 0.5, others: big ? undefined : { 1: 'setts', 4: 'setts' }, ...more });
}
// drops of wax, ash and grit that years have left on the flags. All of it is flat: nothing stands in the way of a fight
function spills(k, q, c, p) {
  const R = q.X.R, n = round((p.bound * p.bound) / 95); for (let i = 0, t = 0; i < n && t < n * 5; t++) { const a = R(6.283), d = Math.sqrt(R()) * p.bound, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (c.lay.shapeOf(x, z)?.id !== p.id || !c.once(x, z, 2.4)) continue; i++; c.mark(['drops', 'dust', 'grit'][i % 3], x, z, R(2.4, 5), { y: p.y + 0.01 }); }
  for (const e of c.edges(p.id)) if (e.L > 3) for (let u = -e.L / 2 + R(1, 4); u < e.L / 2 - 1; u += R(5, 10)) { const [x, z] = e.at(u, -R(1.1, 2.8)); sprawl(q, x, p.y, z, R(1.5, 3)); }
}

/* ---------- what lies round a level ---------- */
// a part of the great church, seen from afar. build(k)
export function distant(c, name, build) { const id = 'far ' + name, before = c.w.fit?.stones.length, q = c.plan.work(id), k = new Carver(c, { id, x: 0, z: 0 }, q, 0, { far: true }); build(k); c.plan.done(id); closeArea(c, id); (c.surrounds ??= new Map()).set(name, (c.w.fit?.stones.length ?? 0) - before); }
export function adrift(c, list, towards) { for (const [i, [u, v, h, w, H]] of list.entries()) { const a = 'adrift ' + i, Q = c.plan.thrift(c.area(a).S, a); islet(c, Q, u, h, v, atan2(towards[0] - u, towards[1] - v) * 0.5, { w, h: H, seed: i + 5, tone: 0.42 }); closeArea(c, a); } }
// the clouds it floats on. banks: [x, z, width] close by; x0, z0, z1: where the rows to either side of it run
export function clouds(c, banks, { x = 0, z0 = 120, z1 = -300, y = -14, tint = [0x8a80a2, 0x968fae], near = 0x9a90b0, haze = 0x7d7494, high = [] } = {}) {
  if (c.w.fit) return; const { R } = c, n = round((z0 - z1) / 27);
  for (let i = 0; i < n; i++) for (const s of SIDES) cloud(c, x + s * R(80, 260), y - 8 + R(-3, 6), z0 - i * 27 + R(-8, 8), R(110, 180), R(30, 46), tint[i % 2], 0.6);
  for (const [u, v, w] of banks) { cloud(c, u, y, v, w, 26, near, 0.68); mist(c, u, y + 6, v + 4, w * 0.9, 24, haze, 0.28); }
  for (const [u, v, h, w] of high) cloud(c, u, h, v, w, 34, 0x8390ba, 0.5);
}
export { Blocks };
