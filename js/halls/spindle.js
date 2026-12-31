// The Spindle: the sixth stage of the Thousand Lamps. A derelict cathedral that was turned into a rope walk, where the wicks of all the candles are
// spun, wound and burnt. Its plan, its fights and where things stand are those of the approved grey level (greybox/spindle.js).
import spec from '../../greybox/spindle.js';
import { greybox } from './greybox.js';
import { mason } from './mason.js';
import { closeArea } from './pack.js';
import { age, border, runner } from './ground.js';
import { plinth } from './waxworks/structure.js';
import { strongboxes } from './waxworks/workshop.js';
import { vaulted } from './ruins.js';
import { spire } from './choir-kit.js';
import { backing, column, masonry, parapet } from './vigil/masonry.js';
import { bracket, clearCircles, survey, workplan } from './vigil/layout.js';
import { cluster } from './vigil/candles.js';
import { saintIn } from './vigil/props.js';
import { steps, sunken } from './vigil.js';
import { more } from './spindle/layout.js';
import { wick } from './spindle/machines.js';
import { candelabrum, grille, hangingChain, jib, spears } from './spindle/works.js';
import { abyss } from './spindle/distance.js';

const { sin, cos, PI, abs, max, min, hypot, round, atan2 } = Math, SIDE = [-1, 1];
const grey = greybox(spec), YARD = 'spinners-yard', WALK = 'spool-to-crossing';
export const fitPlan = (doc) => { // the drum of the south spool stands a hand further back, clear of the circle that is fought in
  const plan = grey.fitPlan(doc); return { ...plan, items: clearCircles(plan.items.map((i) => (i.id === 'south-drum' ? { ...i, x: i.x + 0.4, y: i.y - 0.4 } : i))) };
};
export const look = { 'shuttle-gate': 'cool', 'spinners-yard': 'cool', 'south-spool': 'cool', 'shuttle-vault': 'dim', 'the-crossing': 'cool', 'gate-tower': 'pale', 'wax-shrine': 'warm', 'north-reel': 'cool', 'last-thread': 'pale' };

export function view(lay) {
  const v = grey.view(lay), p = lay.at('the-crossing'); p.enter = [5, 9]; // clear of the wicks that burn on this floor
  return { ...v, tone: { expo: 1.02, sat: 0.98 } };
}

export function workshop(w) {
  const c = mason(w), lay0 = c.ground; c.plan = workplan(c);
  c.ground = () => { sunken(c, lay0, YARD, spec.pits[YARD], look); survey(c, spec, c.plan, more(c.plan)); };
  return c;
}

export function room(c, p) {
  c.base = p.y; const { id } = p, q = c.plan.work(id), { S } = q, item = c.lay.items.get(id), around = c.plan.edges.get(id) ?? [];
  if (item.clear) S.fit?.circles.push({ what: id, x: p.x, z: p.z, radius: item.clear / 2 });
  for (const e of c.edges(id)) {
    const on = around.filter((o) => o.on({ x: e.n[0], y: e.n[1] })), back = on.find((o) => o.wall);
    border(S, e, { w: p.outline.length > 14 ? 0.7 : 1.05, tone: 0.56 }); if (on.length && e.L > 0.6) plinth(c, S, e, 3.2, id); c.skirt(S, e, { down: on.length ? 1.6 : 5 });
    if (back && e.L > 1.2) backing(q, e, { h: back.wall }); else { parapet(q, e, { wax: e.n[1] > 0.5 ? 0.42 : 0.32, gone: 0.09 }); if (!on.length || e.n[1] > 0) grille(q, e); }
    if (e.L > 3 && !on.length) for (const [u] of c.modules(e.L, 12)) { const [x, z] = e.at(u, -2.6); c.rock(S, x, z, 5, p.y - 0.2, round(abs(x * 5 + z)) + 20, c.R(1.3, 2.2)); }
  }
  c.base = p.y; if (id === YARD) steps(c, S, p, spec.pits[YARD], 2);
  const R = min(p.bound, 30) * 0.62; S.part('adrift', () => c.rock(S, p.x, p.z, R, p.y - 1.2, round(abs(p.x)) + 5, 1.1));
  age(c, p, { each: 85, S, keep: id === YARD ? [[p.x, p.z, 21]] : item.clear ? [[p.x, p.z, item.clear * 0.28]] : [] });
  strongboxes(c, p); DRESS[id]?.(c, p, q);
  c.plan.done(id); closeArea(c, id); closeArea(c, 'foot ' + id);
}

const paved = (q, p, L, w = 4.2) => { for (const [a, b] of L) runner(q.S, [p.x + a[0], p.z + a[1]], [p.x + b[0], p.z + b[1]], w, p.y + 0.012, { tone: 0.62 }); };
// Something that stands outside the floor of a room, `out` metres past its edge, near (x, z): a bracket carries it
function outside(c, p, q, x, z, out, w, build) {
  let best; for (const e of c.edges(p.id)) for (let u = -e.L / 2 + w * 0.6; u <= e.L / 2 - w * 0.6; u += 0.5) { const m = e.at(u, 0), d = hypot(m[0] - x, m[1] - z); if (!best || d < best.d) best = { d, e, u, m }; }
  if (!best) return; const { e, u, m } = best, [a, b] = e.at(u, out); if (c.lay.shapeOf(a, b)) return; bracket(q, { x: m[0], y: m[1] }, { x: a, y: b }, p.y - 0.03, w); build(a, b, e);
}
const DRESS = {
  'the-crossing'(c, p, q) {
    paved(q, p, [[[-32, 0], [-7.4, 0]], [[7.4, 0], [32, 0]], [[0, 7.4], [0, 32]], [[0, -7.4], [0, -32]]], 4.6);
    // the two wicks that burn across the floor
    for (const id of ['wick-line-ns', 'wick-line-ew']) { const i = c.lay.items.get(id); if (!i) continue; const a = (i.angle * PI) / 180, L = max(i.w, i.h), t = i.h > i.w ? [-sin(a), cos(a)] : [cos(a), sin(a)], on = (d) => [i.x + t[0] * d, p.y + (id.endsWith('ns') ? 0.11 : 0.15), i.y + t[1] * d]; wick(q, on(-L / 2), on(L / 2), 0.13, { burn: 0.72, light: 0.9 }); }
    // wax has run in from the parapets, and round the seal the flags are broken
    for (const e of c.edges(p.id)) for (const [u] of c.modules(e.L, 5.5)) { const s = u + c.R(-1.2, 1.2), [x, z] = e.at(s, -0.75), o = c.lay.keep({ x, z }, 0.3); if (hypot(o.x - x, o.z - z) > 0.02 || !c.lay.shapeOf(x, z)) continue; cluster(q, x, p.y, z, { r: 0.4, n: 5, k: 0.55, deep: 0.6, yaw: e.yaw, light: 0.7, spill: 1.5 }); }
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 9 + (i % 5) * 4; c.mark(i % 3 ? 'crack' : 'pit', p.x + sin(a) * r, p.z + cos(a) * r, i % 3 ? c.R(4, 7) : 2.6); }
    // brackets over the drop at the corners, with a ring of candles or a hook on each
    for (const [u, v, hold, drop] of [[-1, 1, 'ring', 5], [1, 1, 'hook', 6], [-1, -1, 'hook', 6], [1, -1, 'ring', 5]]) outside(c, p, q, p.x + u * 27, p.z + v * 27, 1.0, 1.5, (x, z, e) => jib(q, x, z, p.y - 0.03, atan2(-e.n[1], e.n[0]), { hold, drop, h: v > 0 ? 3.6 : 5.6, reach: v > 0 ? 2.8 : 3.4 }));
    for (const [u, v] of [[-31, 17], [31, 17], [-14, -33], [14, -33], [-31, -17], [31, -17]]) outside(c, p, q, p.x + u, p.z + v, 0.95, 1.1, (x, z) => candelabrum(q, x, z, p.y - 0.03));
  },
  'spinners-yard'(c, p, q) { for (const [u, v] of [[-14, 25], [14, 25], [30, 12]]) outside(c, p, q, p.x + u, p.z + v, 0.95, 1.1, (x, z) => candelabrum(q, x, z, p.y - 0.03)); outside(c, p, q, p.x + 26, p.z + 20, 1, 1.5, (x, z, e) => jib(q, x, z, p.y - 0.03, atan2(-e.n[1], e.n[0]), { hold: 'ring', h: 3.6, reach: 2.8 })); },
  'gate-tower'(c, p, q) { for (const [u, v] of [[-12, 13], [12, 6]]) outside(c, p, q, p.x + u, p.z + v, 0.95, 1.1, (x, z) => candelabrum(q, x, z, p.y - 0.03)); outside(c, p, q, p.x - 14, p.z + 10, 1, 1.5, (x, z, e) => jib(q, x, z, p.y - 0.03, atan2(-e.n[1], e.n[0]), { hold: 'hook', h: 4 })); },
  'wax-shrine'(c, p, q) { for (const [u, v] of [[-13, 5], [12, 13]]) outside(c, p, q, p.x + u, p.z + v, 0.95, 1.1, (x, z) => candelabrum(q, x, z, p.y - 0.03)); },
  'north-reel'(c, p, q) { outside(c, p, q, p.x + 14, p.z + 10, 1, 1.5, (x, z, e) => jib(q, x, z, p.y - 0.03, atan2(-e.n[1], e.n[0]), { hold: 'ring', h: 3.8, reach: 2.8 })); },
  'last-thread'(c, p, q) { outside(c, p, q, p.x - 12, p.z + 12, 0.95, 1.1, (x, z) => candelabrum(q, x, z, p.y - 0.03)); },
};

const at = (b, t, u = 0) => [b.A[0] + b.d[0] * t + b.d[1] * u, b.A[1] + b.d[1] * t - b.d[0] * u];
const facing = (d) => atan2(d[0], d[1]);
const WAYS = {
  // The sky walk: iron spears between its piers, and the two great chains that carry it, from the masts by the drum to the towers of the gate
  [WALK](c, b, q) {
    const y = c.lay.ground(...at(b, b.s0 + 1)), s0 = b.s0 + 1.6, s1 = b.s1 - 9; for (const s of SIDE) {
      const [x, z] = at(b, s0, s * (b.w + 2.3)); if (c.lay.shapeOf(x, z)) continue; const [e, f] = at(b, s0, s * b.w); bracket(q, { x: e, y: f }, { x, y: z }, y - 0.03, 2.2); masonry(q, x, y - 0.03, z, 1.9, 1.5, 1.9, facing(b.d), 0.46, { row: 0.5, long: 1 }); spire(q.S, x, z, { y0: y + 1.4, top: y + 10.5, w: 1.5, yaw: facing(b.d), tone: 0.52, tall: 3.4 });
      const [u, v] = at(b, s1 - 1.6, s * (b.w + 2.1)), [m, n] = at(b, s0 + 0.9, s * (b.w + 2.3)); q.S.part('corbel', () => q.S.block(u, y + 10.6, v, 0.9, 0.9, 0.9, facing(b.d), 0.5, { b: 0.1 })); hangingChain(q, [m, y + 9.6, n], [u, y + 10.6, v], 5.2, 0.62, 8);
    }
  },
  // Saints look down the stair from both sides of the shrine's door
  'crossing-to-shrine'(c, b, q) { flank(c, b, q, (x, z, y, yaw) => saintIn(q, x, z, y, yaw)); },
  'crossing-to-tower'(c, b, q) { flank(c, b, q, (x, z, y, yaw) => { for (const s of SIDE) column(q, x + cos(yaw) * s * 0.9, z - sin(yaw) * s * 0.9, y, 0.8, 6.5, yaw, { wax: 1 }); }); },
};
// beside the towers of a gate at the head of a stair, on masonry of their own
function flank(c, b, q, build) {
  const up = c.lay.ground(...at(b, b.s1 - 0.1)) > c.lay.ground(...at(b, b.s0 + 0.1)), y = max(c.lay.ground(...at(b, b.s1 - 0.1)), c.lay.ground(...at(b, b.s0 + 0.1))), yaw = facing(b.d) + (up ? PI : 0);
  for (const s of SIDE) { const [x, z] = at(b, b.s1 - 3.5, s * (b.w + 7.4)); if (c.lay.shapeOf(x, z) || [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([u, v]) => c.lay.shapeOf(x + u, z + v))) continue; q.S.part('adrift', () => masonry(q, x, y - 8, z, 3.4, 8, 2.6, yaw, 0.42, { row: 0.8, long: 1.5 })); build(x, z, y, yaw); }
}

export function road(c, b) {
  c.base = 0; const q = c.plan.work(b.id), { S } = q, item = c.lay.items.get(b.id), iron = b.id === WALK || b.id === 'yard-to-spool'; c.paved(b, c.look[c.lay.P[b.b].id]);
  for (const e of c.sides(b)) { c.base = e.y; if (e.slope) c.banister(S, e, { h: 0.86, tone: 0.56 }); else { c.skirt(S, e, { down: 2.4 }); if (item.type !== 'corridor' || e.L > 1) border(S, e, { w: 0.6, tone: 0.54 }); if (iron && e.L > 2) spears(q, e); else parapet(q, e, { wax: 0.4, gone: 0.1 }); } }
  // it stands on arches that go down into the clouds
  c.base = 0; const L = b.s1 - b.s0, n = max(1, round(L / 11)), y0 = c.lay.ground(...at(b, b.s0 + 0.05)), y1 = c.lay.ground(...at(b, b.s1 - 0.05)); if (L > 5) vaulted(c, S, b, { y0, y1, piers: Array.from({ length: n + 1 }, (_, i) => b.s0 + 0.4 + ((L - 0.8) * i) / n), deep: 9 + abs(y1 - y0) / n });
  for (let i = 0; i < L / 9; i++) { const t = b.s0 + c.R(L), [x, z] = at(b, t, c.R(-0.6, 0.6) * b.w); if (abs(y1 - y0) < 0.1) c.mark(i % 2 ? 'crack' : 'dust', x, z, c.R(2.5, 4.5), { y: y0 }); }
  WAYS[b.id]?.(c, b, q); c.plan.done(b.id); closeArea(c, b.id);
}

export function beyond(c) {
  c.base = 0; for (const id of [...c.plan.jobs.keys()]) { c.plan.work(id); c.plan.done(id); closeArea(c, id); }
  abyss(c);
}
