// The Choir Stair: who lives there, who stands with whom, and what can be worked out on paper. js/stairway_ai.js has them fight by these.
// body: whoever stands in, until the sculpture has been fetched
export const STAIR_FOES = {
  prefect: { name: 'Choir Prefect', body: 'candle',     voice: 'candle',     hp: 132, dmg: 24, spd: 2.5, r: 0.62, xp: 24, drop: 0.5,  guard: 3.4 },
  page:    { name: 'Echo Page',     body: 'weaver',     voice: 'weaver',     hp: 84,  dmg: 24, spd: 3.1, r: 0.54, xp: 19, drop: 0.4,  guard: 2.4 },
  imp:     { name: 'Clapper Imp',   body: 'choir',      voice: 'choir',      hp: 76,  dmg: 25, spd: 3.8, r: 0.5,  xp: 16, drop: 0.34, guard: 2.6 },
  stall:   { name: 'Choir Stall',   body: 'bellbearer', voice: 'bellbearer', hp: 196, dmg: 34, spd: 2.2, r: 1.15, xp: 28, drop: 0.56, guard: 7 },
};

const rehearsal = { prefect: 1, choir: 3, stall: 1, imp: 1 }, count = { prefect: 1, choir: 3 };
export const STAIR_DRILLS = {
  prefect: count, page: { page: 1, votary: 2 }, imp: { imp: 1, sentinel: 1 }, stall: { stall: 1, choir: 2 }, rehearsal,
};
const approach = {
  arrival: { page: 1, choir: 3 }, west: rehearsal, watch: count, a: { imp: 1, choir: 2 }, east: { imp: 2, votary: 1 }, tide: { stall: 1, choir: 3 },
  b: { imp: 1, stall: 1 }, gate: rehearsal, ruler: { ...count, page: 1 }, hunt: { page: 1, hart: 1 }, clue: { page: 1, votary: 2 }, secret: rehearsal,
};
export const stairApproach = (node) => node.realm === 'stair' && approach[node.key];

export const RING0 = 1.3, RING1 = 5.6, BELL = 0.62, ROW = 2.6, SHELTER = 6;
const { sin, cos, hypot, atan2, abs, PI, min, floor } = Math;
const turned = (a, b) => abs(((b - a + PI * 3) % (PI * 2)) - PI);

// One finger, two, three, and a breath before the choir comes in
export const fingers = (t) => min(3, floor(t * 3.75));

// Is somebody under a mark on the ground? It is the same test as for the blow that was copied
export function under(kind, o, x, z) {
  const dx = x - o.x, dz = z - o.z;
  if (kind === 'line') {
    const l = dx * sin(o.yaw) + dz * cos(o.yaw);
    return l >= 0 && l <= o.len && abs(dx * cos(o.yaw) - dz * sin(o.yaw)) <= o.w / 2;
  }
  return hypot(dx, dz) <= o.r && (kind !== 'cone' || turned(o.yaw, atan2(dx, dz)) <= o.half);
}
// What a Page can write down: a mark on the ground, and nothing that follows anybody about
export function noted(e, kind, o) {
  if (e.kind === 'page' || e.kind === 'boss' || !['circle', 'cone', 'line'].includes(kind) || (kind === 'line' ? !(o?.len && o.w) : !o?.r)) return null;
  return { kind, dmg: e.dmg, pack: e.pack, o: { x: o.x ?? e.x, z: o.z ?? e.z, yaw: o.yaw ?? 0, ...(kind === 'line' ? { len: o.len, w: o.w } : { r: o.r, half: o.half ?? PI }) } };
}
// How far out the bell is, t from 0 to 1: slowly at first
export const swing = (t) => RING0 + (RING1 - RING0) * t ** 1.25;
// Is a blow from there caught by the front of the pew?
export const fronted = (stall, x, z, half = 1.15) => turned(stall.face, atan2(x - stall.x, z - stall.z)) < half;
// Is somebody behind it, as seen from there?
export function sheltered(stall, f, p) {
  const ax = f.x - p.x, az = f.z - p.z, l = hypot(ax, az) || 1, u = ((stall.x - p.x) * ax + (stall.z - p.z) * az) / l;
  return u > 0 && u < l && hypot(f.x - stall.x, f.z - stall.z) < SHELTER && abs((stall.x - p.x) * az - (stall.z - p.z) * ax) / l < stall.r * 1.3;
}
