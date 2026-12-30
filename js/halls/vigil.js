// The Vigil: the fifth stage of the Thousand Lamps. A derelict cathedral where a watch was kept over the names of the dead, and where the wax of
// all its candles has run over everything. Its plan, its fights and where things stand are those of the approved grey level (greybox/vigil.js).
import spec from '../../greybox/vigil.js';
import { greybox } from './greybox.js';
import { mason } from './mason.js';
import { closeArea } from './pack.js';
import { age, border, runner } from './ground.js';
import { plinth } from './waxworks/structure.js';
import { strongboxes } from './waxworks/workshop.js';
import { vaulted } from './ruins.js';
import { backing, parapet } from './vigil/masonry.js';
import { survey, workplan } from './vigil/layout.js';
import { abyss } from './vigil/distance.js';

const { sin, cos, PI, abs, max, min, hypot, round } = Math;
const grey = greybox(spec), BOWL = 'thousand-flames';
export function fitPlan(doc) { // two things stand a hand further back, clear of the circles that are fought in
  const plan = grey.fitPlan(doc), back = { 'names-plinth-s': 0.35, 'chest-terrace': 0.2, 'solid chest-terrace': 0.2 };
  const items = plan.items.map((i) => (back[i.id] ? { ...i, y: i.y + back[i.id] } : i)), rooms = new Map(items.filter((i) => i.clear).map((i) => [i.id, i]));
  return { ...plan, items: items.map((i) => {
    const o = i.set && rooms.get(i.parent); if (!o) return i;
    const a = (i.angle * PI) / 180, du = (o.x - i.x) * cos(a) + (o.y - i.y) * sin(a), dv = (o.y - i.y) * cos(a) - (o.x - i.x) * sin(a), gap = hypot(max(0, abs(du) - i.w / 2), max(0, abs(dv) - i.h / 2)) - o.clear / 2 - 0.55, l = hypot(o.x - i.x, o.y - i.y);
    return gap < 0 && gap > -1.2 ? { ...i, x: i.x + ((o.x - i.x) / l) * gap, y: i.y + ((o.y - i.y) / l) * gap } : i;
  }) };
}
export const look = { 'first-lamp': 'cool', 'unspoken-names': 'cool', 'weeping-saint': 'pale', 'lantern-walk': 'cool', 'vigil-terrace': 'cool', 'wax-chapel': 'warm', 'thousand-flames': 'cool', 'west-vigil-arcade': 'dim', 'east-vigil-terrace': 'pale', 'vigil-causeway': 'pale', 'spindle-door': 'cool' };

export function view(lay) {
  const v = grey.view(lay);
  return { ...v, tone: { expo: 1.02, sat: 0.96 } };
}

export function workshop(w) {
  const c = mason(w), lay0 = c.ground; c.plan = workplan(c);
  c.ground = () => {
    // The floor of the arena is let down in the middle, so its flags have a hole in them (c.deck lays only whole outlines)
    const p = w.lay.at(BOWL), whole = c.deck, q = spec.pits[BOWL], line = p.outline;
    c.deck = (Q, look) => { if (Q.length === line.length && Q.every((v, i) => v[0] === line[i][0] && v[2] === line[i][1])) for (const s of [-1, 1]) whole(half(p, line, q.outer, s), look); else whole(Q, look); };
    lay0(); c.deck = whole; c.deck(Array.from({ length: 72 }, (_, i) => [p.x + sin((i / 72) * 2 * PI) * q.inner, p.y - q.deep, p.z + cos((i / 72) * 2 * PI) * q.inner]), look[BOWL]);
    survey(c, spec, c.plan);
  };
  return c;
}
// one side of a floor with half of a round hole in it
function half(p, line, r, s) {
  const out = []; line.forEach((a, i) => { const b = line[(i + 1) % line.length], u = (a[0] - p.x) * s, v = (b[0] - p.x) * s; if (u >= 0) out.push(a); if (u * v < 0) out.push([p.x, a[1] + ((b[1] - a[1]) * (p.x - a[0])) / (b[0] - a[0])]); });
  // begin where the outline comes back to the middle line, then follow the hole
  const cut = out.map((q, i) => [q, i]).filter(([q]) => abs(q[0] - p.x) < 1e-6).map(([, i]) => i), from = cut.find((i) => cut.includes((i + 1) % out.length)), L = [...out.slice(from + 1), ...out.slice(0, from + 1)], end = L.at(-1), up = Math.sign(end[1] - p.z), arc = Array.from({ length: 37 }, (_, i) => { const a = (i / 36) * PI; return [p.x + s * sin(a) * r, p.z + up * cos(a) * r]; });
  return [...L, ...arc].map(([x, z]) => [x, p.y - 0.004, z]);
}

const SIDE = [-1, 1];
function steps(c, S, p) {
  const { inner, outer, deep } = spec.pits[BOWL], n = 5, R = S.R; for (let i = 0; i < n; i++) { const r1 = outer - ((outer - inner) * i) / n, r0 = outer - ((outer - inner) * (i + 1)) / n, y = p.y - (deep * (i + 1)) / n, m = 56, off = i % 2 ? 0.5 : 0; for (let j = 0; j < m; j++) { const a = ((j + 0.5 + off) / m) * 2 * PI, r = (r0 + r1) / 2 + 0.02, l = (2 * PI * r1) / m; S.block(p.x + sin(a) * r, y - 0.13 + R(-0.006, 0.004), p.z + cos(a) * r, l - 0.015, 0.26, r1 - r0 + 0.1, a, 0.56 * R(0.85, 1.12), { b: 0.03 }); } }
  for (let j = 0; j < 60; j++) { const a = ((j + 0.5) / 60) * 2 * PI, r = outer + 0.26; S.block(p.x + sin(a) * r, p.y - 0.1, p.z + cos(a) * r, (2 * PI * (r + 0.26)) / 60 - 0.015, 0.23, 0.56, a, 0.66 * R(0.9, 1.1), { b: 0.035 }); }
  c.w.fit?.decks.push({ y: p.y, P: Array.from({ length: 40 }, (_, i) => [p.x + sin((i / 40) * 2 * PI) * outer, p.z + cos((i / 40) * 2 * PI) * outer]) });
}

export function room(c, p) {
  c.base = p.y; const { id } = p, q = c.plan.work(id), { S } = q, item = c.lay.items.get(id), around = c.plan.edges.get(id) ?? [];
  if (item.clear) S.fit?.circles.push({ what: id, x: p.x, z: p.z, radius: item.clear / 2 });
  for (const e of c.edges(id)) {
    const on = around.filter((o) => o.on({ x: e.n[0], y: e.n[1] })), back = on.find((o) => o.wall), small = p.outline.length > 14;
    border(S, e, { w: small ? 0.7 : 1.05, tone: 0.56 });
    if (on.length && e.L > 0.6) plinth(c, S, e, 3.2, id); c.skirt(S, e, { down: on.length ? 1.6 : 5 });
    if (back && e.L > 1.2) { const niches = id === 'weeping-saint' ? c.lay.items.get('saint-niches-n') : undefined; backing(q, e, { h: back.wall, skip: (u) => niches && abs(e.at(u)[0] - niches.x) < 17.5 }); }
    else parapet(q, e, { wax: e.n[1] > 0.5 ? 0.62 : 0.46, gone: id === 'weeping-saint' || id === 'lantern-walk' ? 0.2 : 0.09 });
    if (e.L > 3 && !on.length) for (const [u] of c.modules(e.L, 12)) { const [x, z] = e.at(u, -2.6); c.rock(S, x, z, 5, p.y - 0.2, round(abs(x * 5 + z)) + 20, c.R(1.3, 2.2)); }
  }
  c.base = p.y; if (id === BOWL) steps(c, S, p);
  const R = min(p.bound, 30) * 0.62; S.part('adrift', () => c.rock(S, p.x, p.z, R, p.y - 1.2, round(abs(p.x)) + 5, 1.1));
  age(c, p, { each: 85, S, keep: item.clear ? [[p.x, p.z, item.clear * 0.28]] : [] });
  strongboxes(c, p); DRESS[id]?.(c, p, q);
  c.plan.done(id); closeArea(c, id); closeArea(c, 'foot ' + id);
}

// a slab over somebody, with a raised border round what was cut into it
function ledger(c, q, x, z, w, yaw, y) {
  c.mark('ledger', x, z, w, { yaw, y: y + 0.012 }); const { S } = q, at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v];
  S.part('paving', () => { for (const s of SIDE) { const [a, b] = at(s * w * 0.5, 0), [d, e] = at(0, s * w); S.block(a, y - 0.03, b, 0.13, 0.12, w * 2 + 0.13, yaw, 0.66, { b: 0.02 }); S.block(d, y - 0.03, e, w - 0.13, 0.12, 0.13, yaw, 0.66, { b: 0.02 }); } });
}
const DRESS = {
  'first-lamp'(c, p) { c.mark('rose', p.x, p.z, 9); },
  'unspoken-names'(c, p, q) {
    c.mark('rose', p.x, p.z, 15);
    // the dead of the court lie in rows round the rose, and the way through leads between them
    for (const s of SIDE) for (let j = -4; j <= 4; j++) for (const r of [0, 1]) { const x = p.x + j * 3.5, z = p.z + s * (9.6 + r * 4.6); if (hypot(x - p.x, z - p.z) > 18.4 && r) continue; if ((j * 7 + r * 3 + s + 40) % 6 === 0) { c.mark('crack', x, z, 4); continue; } ledger(c, q, x, z, 1.75, 0, p.y); }
    runner(q.S, [p.x - 32.5, p.z], [p.x - 8.2, p.z], 4.4, p.y + 0.012, { tone: 0.6 }); runner(q.S, [p.x + 8.2, p.z], [p.x + 32.5, p.z], 4.4, p.y + 0.012, { tone: 0.6 });
  },
  'weeping-saint'(c, p, q) { for (let x = -26; x < 44; x += 6.4) ledger(c, q, x, -14.6, 1.7, PI / 2, p.y); },
  'vigil-terrace'(c, p, q) {
    // two worn ways cross here: the walk to the arena, and the way to the chapel door
    const y = p.y + 0.012, box = [[-7.4, -7.4], [7.4, -7.4], [7.4, 7.4], [-7.4, 7.4]]; runner(q.S, [p.x - 16.5, p.z], [p.x - 7.7, p.z], 4.2, y, { tone: 0.62 }); runner(q.S, [p.x + 7.7, p.z], [p.x + 15.8, p.z], 4.2, y, { tone: 0.62 }); runner(q.S, [p.x, p.z - 7.7], [p.x, p.z - 16.5], 4.2, y, { tone: 0.62 });
    box.forEach((a, i) => { const b = box[(i + 1) % 4], t = [(b[0] - a[0]) / 14.8, (b[1] - a[1]) / 14.8]; runner(q.S, [p.x + a[0] - t[0] * 0.45, p.z + a[1] - t[1] * 0.45], [p.x + b[0] - t[0] * 0.5, p.z + b[1] - t[1] * 0.5], 0.9, y, { tone: 0.4, line: false }); });
    for (const u of SIDE) for (const v of SIDE) { ledger(c, q, p.x + u * 4.7, p.z + v * 3.5, 1.7, 0, p.y); if (u * v > 0) ledger(c, q, p.x + u * 1.75, p.z + v * 3.5, 1.7, 0, p.y); }
    for (const [u, v, k] of [[-10, 8, 6], [9, 10, 7], [-9, -11, 6], [10.5, -9, 5]]) { c.mark('crack', p.x + u, p.z + v, k); c.mark('pit', p.x + u, p.z + v, k * 0.4); }
  },
  'vigil-causeway'(c, p, q) {
    runner(q.S, [p.x, p.z + 41], [p.x, p.z - 41], 4.6, p.y + 0.012, { tone: 0.62, skip: (x, z) => [-140, -162, -184].some((k) => hypot(x - p.x, z - k) < 5.9) || abs(z + 126) < 1.8 });
  },
};

export function road(c, b) {
  c.base = 0; const q = c.plan.work(b.id), { S } = q, item = c.lay.items.get(b.id); c.paved(b, c.look[c.lay.P[b.b].id]);
  for (const e of c.sides(b)) { c.base = e.y; if (e.slope) c.banister(S, e, { h: 0.86, tone: 0.56 }); else { c.skirt(S, e, { down: 2.4 }); if (item.type !== 'corridor' || e.L > 1) border(S, e, { w: 0.6, tone: 0.54 }); parapet(q, e, { wax: 0.5, gone: 0.1 }); } }
  // it stands on arches that go down into the clouds
  c.base = 0; const L = b.s1 - b.s0, n = max(1, round(L / 11)), y0 = c.lay.ground(...at(b, b.s0 + 0.05)), y1 = c.lay.ground(...at(b, b.s1 - 0.05)); if (L > 5) vaulted(c, S, b, { y0, y1, piers: Array.from({ length: n + 1 }, (_, i) => b.s0 + 0.4 + ((L - 0.8) * i) / n), deep: 9 + abs(y1 - y0) / n });
  for (let i = 0; i < L / 9; i++) { const t = b.s0 + c.R(L), [x, z] = at(b, t, c.R(-0.6, 0.6) * b.w); if (abs(y1 - y0) < 0.1) c.mark(i % 2 ? 'crack' : 'dust', x, z, c.R(2.5, 4.5), { y: y0 }); }
  c.plan.done(b.id); closeArea(c, b.id);
}
const at = (b, t, u = 0) => [b.A[0] + b.d[0] * t + b.d[1] * u, b.A[1] + b.d[1] * t - b.d[0] * u];

export function beyond(c) {
  c.base = 0; for (const id of [...c.plan.jobs.keys()]) { c.plan.work(id); c.plan.done(id); closeArea(c, id); }
  abyss(c);
}
