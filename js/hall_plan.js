// What the plan of a level says about its fights: who waits where, which room is the court, and how wide its ring can be.
import { NODES } from './atlas.js';
import { plannedStage } from './plan_stages.js';
import { stageOf } from './realm_stages.js';

const { hypot, sin, cos, min, abs, sqrt, PI } = Math;
export const WIDEST = 16.5; // the courts of the islands, which every boss was made for
const PACK = 11; // who stands nearer together than this wakes together

// ?play=lamps&stage=vigil opens a planned level with its enemies in it
export function playSite(params) {
  const realm = params.get('play'), slug = params.get('stage'), s = realm && plannedStage(realm, slug) && stageOf(realm, slug);
  return s ? NODES[s.node] : null;
}
export const playUrl = (realm, slug) => '?' + new URLSearchParams({ play: realm, stage: slug });

/* ---------- what the plan says ---------- */
// The room where the level is decided: the one with the boss in it, or the one whose waves are set off by a trigger
export function courtRoom(lay) {
  const { items } = lay.plan, at = (id) => lay.P.findIndex((p) => p.id === id);
  const boss = items.find((i) => i.type === 'boss'), trigger = items.find((i) => i.type === 'trigger');
  const i = boss ? at(boss.parent) : lay.P.findIndex((p) => p.boss);
  if (i >= 0) return i;
  const j = trigger ? at(trigger.parent) : lay.P.findIndex((p) => p.id.replace(/^the-/, '') === lay.planned);
  return j >= 0 ? j : lay.P.reduce((a, p, k) => (p.r > lay.P[a].r ? k : a), 0);
}
// The rooms from one to another along the main route that the plan draws, both ends included. Empty if the plan has no such route
export function mainRoad(lay, from, to) {
  const came = new Map([[from, -1]]), open = [from];
  for (const i of open) for (const b of lay.B) {
    const j = b.way !== 'main' ? -1 : b.a === i ? b.b : b.b === i ? b.a : -1;
    if (j >= 0 && !came.has(j)) came.set(j, i), open.push(j);
  }
  const road = [];
  if (came.has(to)) for (let i = to; i >= 0; i = came.get(i)) road.unshift(i);
  return road;
}
// The widest circle of open floor in a room, not far from a place in it
export function openRing(paths, lay, i, from, far = 14) {
  const P = lay.P[i], R = P.bound + 1, n = Math.ceil(R / paths.cell), rim = [], inside = (k) => { const m = paths.middle(k); return lay.room(m.x, m.z) === i && paths.free(k); };
  const k0 = paths.square(P.x, P.z);
  for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
    const k = k0 + b * paths.w + a;
    if (k < 0 || k >= paths.w * paths.h || inside(k)) continue;
    if (inside(k + 1) || inside(k - 1) || inside(k + paths.w) || inside(k - paths.w)) rim.push(paths.middle(k));
  }
  let best = { x: from.x, z: from.z, r: 0 }, score = -Infinity;
  for (let b = -far; b <= far; b++) for (let a = -far; a <= far; a++) {
    const x = from.x + a, z = from.z + b, away = hypot(a, b);
    if (away > far || !inside(paths.square(x, z))) continue;
    let r = WIDEST;
    for (const q of rim) r = min(r, hypot(q.x - x, q.z - z));
    if (r - away * 0.12 > score) (score = r - away * 0.12), (best = { x, z, r });
  }
  return best;
}
// Who waits in the halls: [{ kind, x, z, room, pack }]. What a trigger sends in comes later.
export function posted(lay) {
  const list = [], groups = [];
  for (const q of lay.foes) {
    if (q.trigger) continue;
    const room = lay.P.findIndex((p) => p.id === q.parent), i = room >= 0 ? room : lay.room(q.x, q.y) >= 0 ? lay.room(q.x, q.y) : nearest(lay, q); // on a road they belong to the closer of its rooms
    let g = groups.find((k) => k.room === i && k.at.some((a) => hypot(a.x - q.x, a.y - q.y) < PACK));
    if (!g) groups.push((g = { room: i, at: [], id: 'hall' + groups.length }));
    g.at.push(q);
    for (const s of scattered(q)) list.push({ ...s, room: i, pack: g.id });
  }
  return list;
}
const nearest = (lay, q) => lay.P.reduce((a, p, k) => (hypot(p.x - q.x, p.z - q.y) < hypot(lay.P[a].x - q.x, lay.P[a].z - q.y) ? k : a), 0);
function scattered(q) {
  const n = q.count || 1, r = n > 1 ? q.radius || 2 : 0;
  return Array.from({ length: n }, (_, k) => ({ kind: q.enemy, champion: !!q.champion, x: q.x + sin(k * 2.39996) * r * sqrt((k + 0.5) / n), z: q.y + cos(k * 2.39996) * r * sqrt((k + 0.5) / n) }));
}
// The waves of a trigger, in order
export function wavesOf(lay, room) {
  const ids = new Set(lay.plan.items.filter((i) => i.type === 'trigger' && i.parent === lay.P[room].id).map((i) => i.id)), waves = [];
  for (const q of lay.foes) if (ids.has(q.trigger)) (waves[(q.wave || 1) - 1] ??= []).push(...scattered(q));
  return waves.filter(Boolean);
}
export const altarOf = (lay, P) => lay.plan.items.find((k) => k.type === 'zone' && /altar/.test(k.id) && k.solid && k.parent === P.id);
export const within = (q, p) => { const a = ((q.angle || 0) * PI) / 180, x = p.x - q.x, z = p.z - q.y; return abs(x * cos(a) + z * sin(a)) < q.w / 2 && abs(z * cos(a) - x * sin(a)) < q.h / 2; };
