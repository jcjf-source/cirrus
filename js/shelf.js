// Halcyon Shelf. Keep the combat IDs when the temporary host bodies are replaced.
export const SHELF_FOES = {
  usher:  { name: 'Marble Usher',    body: 'votary',   voice: 'votary',   hp: 86,  dmg: 24, spd: 3,   r: 0.62, xp: 15, drop: 0.36, guard: 3.5 },
  keeper: { name: 'Basin Keeper',    body: 'sentinel', voice: 'sentinel', hp: 164, dmg: 32, spd: 2.8, r: 0.88, xp: 26, drop: 0.58, guard: 6 },
  runner: { name: 'Dovecote Runner', body: 'choir',    voice: 'choir',    hp: 61,  dmg: 13, spd: 3.6, r: 0.51, xp: 13, drop: 0.34, guard: 2 },
  mason:  { name: 'Fountain Mason',  body: 'weaver',   voice: 'weaver',   hp: 105, dmg: 23, spd: 2.6, r: 0.61, xp: 21, drop: 0.48, guard: 3 },
};

const steps = { usher: 1, wisp: 3 }, basin = { keeper: 1, votary: 2 },
  aviary = { runner: 1, wisp: 3 }, fountain = { mason: 1, keeper: 1, votary: 2 };

// One authored pack on the first island. The rest of the voyage can still vary.
const approach = {
  arrival: steps, west: steps, watch: basin, a: basin,
  east: aviary, tide: aviary, b: aviary,
  gate: { mason: 1, usher: 1 }, ruler: fountain, clue: { usher: 2, choir: 1 },
};
export function shelfApproach(node) {
  if (node.realm === 'shelf') return approach[node.key];
}

// Fountain Court teaches the rush on its own before mixing in breakable cover on return visits.
export function fountainWave(wave, cleared) {
  if (wave === 1) return basin;
  return cleared ? fountain : { keeper: 1, usher: 1, choir: 2 };
}

export const DRILLS = {
  usher: { usher: 1 },
  keeper: { keeper: 1 },
  runner: aviary,
  mason: { mason: 1 },
  fountain,
};

// The crowned bird can keep a wider formation than the Runner. A separated or
// stunned guard cannot protect either leader, even while flying back into place.
export function guarding(f, leader) {
  return f.leader === leader && !leader.dead && !f.dead && !f.enter && !f.flight?.aim && !f.flight?.dive && !(f.born > 0.2) &&
    !(f.stun > 0 || f.fear > 0) && Math.hypot(f.x - leader.x, f.z - leader.z) <= (leader.kind === 'boss' ? 6 : 3.3);
}
export function guardCount(leader) {
  let n = 0;
  if (leader.flock) for (const f of leader.flock) if (guarding(f, leader)) n++;
  return n;
}
export function interceptingWisp(e, hit) {
  if (!e.crowned || hit.dot || hit.proc || hit.src || !hit.sw) return;
  return e.flock.find((f) => guarding(f, e));
}
export function releaseFlock(e) {
  for (const f of e.flock) if (f.leader === e) f.leader = null;
  e.flock = null;
  e.crowned = false;
  if (e.kind === 'runner' && e.m) {
    e.m.crowned = false;
    if (e.m.move === 'crown') e.m.move = 'idle';
  }
}

// The two rows of collision circles leave a three-unit gap. Lay them across
// the Mason's aim and put the water on the player's side of the partition.
export function partitionPlan(e, target, island, solids) {
  const dx = target.x - e.x, dz = target.z - e.z, d = Math.hypot(dx, dz);
  if (!island || d < 3.6 || d > 10) return;
  const sx = dx / d, sz = dz / d, yaw = Math.atan2(sx, sz);
  const at = (across, forward = 0) => ({
    x: target.x + sz * across + sx * (forward - 1.5),
    z: target.z - sx * across + sz * (forward - 1.5),
  });
  const panels = [-1, 1].map((side) => ({
    ...at(3 * side), yaw, stones: [2, 3, 4].map((n) => ({ ...at(n * side), r: 0.53 })),
  }));
  // Refuse sites that would close a bridge, overlap scenery or fill the gap.
  for (let n = -4; n <= 4; n++) {
    const q = at(n);
    if (Math.hypot(q.x - island.x, q.z - island.z) > island.r - 1.2 ||
        solids.some((s) => Math.hypot(q.x - s.x, q.z - s.z) < s.r + 0.65)) return;
  }
  return { panels, jet: { ...at(-4.5, 1.5), yaw: yaw + Math.PI / 2, len: 9, w: 1.65 } };
}

// The same dimensions drive the warning and collision, including at diagonal angles.
// A fountain or spool near the rim aims at the player's last position.
// The far end stops at the actual edge of the court.
export function acrossCourt(B, from, target, w) {
  const yaw = Math.atan2(target.x - from.x, target.z - from.z);
  const dx = B.x - from.x, dz = B.z - from.z;
  const along = dx * Math.sin(yaw) + dz * Math.cos(yaw);
  const len = along + Math.sqrt(Math.max(0, B.r ** 2 - dx ** 2 - dz ** 2 + along ** 2));
  return { x: from.x, z: from.z, yaw, w, len };
}
export function inLane(lane, x, z) {
  const dx = x - lane.x, dz = z - lane.z, s = Math.sin(lane.yaw), c = Math.cos(lane.yaw);
  const ahead = dx * s + dz * c;
  return ahead >= 0 && ahead <= lane.len && Math.abs(dx * c - dz * s) <= lane.w / 2;
}
