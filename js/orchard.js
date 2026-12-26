// Local enemies use combat IDs independent of the current stand-in bodies.
export const ORCHARD_FOES = {
  cherub:   { name: 'Rotten Cherub',       body: 'seraph',     voice: 'seraph',     hp: 74,  dmg: 26, spd: 3.3, r: 0.58, xp: 16, drop: 0.32, guard: 2.5 },
  gardener: { name: 'Thornbound Gardener', body: 'weaver',     voice: 'weaver',     hp: 124, dmg: 24, spd: 2.8, r: 0.66, xp: 22, drop: 0.46, guard: 4 },
  maw:      { name: 'Orchard Maw',         body: 'bellbearer', voice: 'bellbearer', hp: 168, dmg: 37, spd: 2.2, r: 0.88, xp: 25, drop: 0.5,  guard: 6 },
  graft:    { name: 'Grafting Hart',       body: 'hart',       voice: 'hart',       hp: 182, dmg: 32, spd: 3.7, r: 0.94, xp: 26, drop: 0.54, guard: 6 },
};

const harvest = { cherub: 1, votary: 2 }, stakes = { gardener: 1, cherub: 1 },
  bite = { maw: 1, cherub: 1 }, graft = { graft: 1, cherub: 1 };
export const ORCHARD_DRILLS = {
  cherub: { cherub: 1 }, gardener: { gardener: 1 }, maw: { maw: 1 }, graft,
  trellis: { gardener: 1, maw: 1, cherub: 2 },
};
const approach = {
  arrival: harvest, west: stakes, watch: { gardener: 1, votary: 2 }, a: stakes,
  east: bite, tide: bite, b: { cherub: 2, maw: 1 }, gate: graft,
  ruler: { graft: 1, gardener: 1 }, hunt: graft, clue: bite, secret: ORCHARD_DRILLS.trellis,
};
export const orchardApproach = (node) => node.realm === 'orchards' && approach[node.key];

export const PEAR_RADIUS = 2.55, BITE = 2.45, HOOK = 2.35, REACH = 6.1;
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function nearest(items, from, range, eligible = () => true) {
  let found = null;
  for (const it of items) {
    if (!eligible(it)) continue;
    const d = gap(it, from);
    if (d > range) continue;
    range = d;
    found = it;
  }
  return found;
}

// Grow across the approach. Shift inward on small terraces so the ends
// remain reachable. Reject placements over a rock or across a bridge.
export function hedgePlan(e, p, island, solids) {
  if (!island || island.r < 4) return;
  const aim = Math.atan2(p.x - e.x, p.z - e.z);
  const half = Math.min(4.1, island.r * 0.55);
  for (const back of [1.45, 2.6, 0.25]) {
    const x = p.x - Math.sin(aim) * back, z = p.z - Math.cos(aim) * back;
    for (const angle of [0, 0.52, -0.52]) {
      const yaw = aim + Math.PI / 2 + angle;
      const at = (d) => ({ x: x + Math.sin(yaw) * d, z: z + Math.cos(yaw) * d });
      const ends = [-half, half].map((d) => ({ ...at(d), r: 0.66 }));
      if (ends.some((q) => gap(q, island) > island.r - 1.1)) continue;
      const lane = { ...ends[0], yaw, len: half * 2, w: 1.35 };
      if (solids.some((s) => segmentGap(lane, s) < s.r + 0.7)) continue;
      return { x, z, ends, lane };
    }
  }
}

export function segmentGap(lane, p) {
  const dx = Math.sin(lane.yaw), dz = Math.cos(lane.yaw);
  const n = Math.max(0, Math.min(lane.len, (p.x - lane.x) * dx + (p.z - lane.z) * dz));
  return Math.hypot(p.x - lane.x - dx * n, p.z - lane.z - dz * n);
}

export function meal(maw, pos, fruit, foes) {
  // Take one thing per bite. A pear always spares anything standing on it.
  return nearest(fruit, pos, BITE, (f) => !f.gone) || nearest(foes, pos, BITE, (e) =>
    e !== maw && !e.dead && !e.enter && !e.immune && !e.horde && !e.elite && !e.leader &&
    !(e.born > 0) && e.kind !== 'boss' && e.kind !== 'maw' && e.pack !== 'parade');
}
export const graftHit = (d) => d >= HOOK && d <= REACH;
