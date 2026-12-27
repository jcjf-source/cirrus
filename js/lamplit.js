// The Thousand Lamps: who lives there, who stands with whom, and the rules of wax and flame. js/lamplit_ai.js has them fight by these.
// body: whoever stands in, until the sculpture has been fetched
export const LAMP_FOES = {
  porter:     { name: 'Tallow Porter', body: 'sentinel', voice: 'sentinel', hp: 148, dmg: 22, spd: 2.3, r: 0.84, xp: 24, drop: 0.48, guard: 5 },
  wickrunner: { name: 'Wick Runner',   body: 'votary',   voice: 'votary',   hp: 70,  dmg: 27, spd: 4.2, r: 0.5,  xp: 17, drop: 0.34, guard: 2 },
  waxknight:  { name: 'Wax Knight',    body: 'solarius', voice: 'solarius', hp: 158, dmg: 33, spd: 2.6, r: 0.74, xp: 27, drop: 0.54, guard: 6 },
  lampthief:  { name: 'Lamp Thief',    body: 'weaver',   voice: 'weaver',   hp: 82,  dmg: 19, spd: 4.1, r: 0.54, xp: 18, drop: 0.4,  guard: 2.4 },
};

const waxworks = { porter: 1, waxknight: 1, wickrunner: 1 }, tithe = { porter: 1, votary: 2 }, handoff = { lampthief: 1, waxknight: 1 };
export const LAMP_DRILLS = {
  porter: { porter: 1 }, wickrunner: { wickrunner: 1 }, waxknight: { waxknight: 1 }, lampthief: { lampthief: 1, votary: 2 }, waxworks,
};
const approach = {
  arrival: tithe, west: waxworks, watch: { lampthief: 1, votary: 3 }, a: { wickrunner: 1, candle: 1, votary: 1 }, east: { wickrunner: 2, lampthief: 1 },
  tide: { waxknight: 1, votary: 2 }, b: handoff, gate: waxworks, ruler: { ...waxworks, lampthief: 1 }, hunt: { porter: 1, wickrunner: 1 },
  clue: { lampthief: 1, candle: 1 }, secret: waxworks,
};
export const lampApproach = (node) => node.realm === 'lamps' && approach[node.key];

export const SPILL = 6.2, SPREAD = 0.5, WADE = 0.55, WICK = 1.15, COAT = 0.34;
const { sin, cos, hypot, max, min } = Math;

// A vat tipped out: a few pools, each wider than the one before it. What lies between them is dry enough to walk on
export function spill(x, z, yaw) {
  const at = (d, a, r) => ({ x: x + sin(yaw + a) * d, z: z + cos(yaw + a) * d, r });
  return [at(1.5, 0, 0.95), at(3, 0, 1.35), at(4.7, -0.26, 1.45), at(4.8, 0.26, 1.45)];
}
export const wading = (pools, p, pad = 0) => pools.some((q) => hypot(p.x - q.x, p.z - q.z) < q.r + pad);

// How far along a wick somebody stands, and how far from it
export function along(wick, p) {
  const dx = wick.x1 - wick.x0, dz = wick.z1 - wick.z0, l = hypot(dx, dz) || 1, u = max(0, min(l, ((p.x - wick.x0) * dx + (p.z - wick.z0) * dz) / l));
  return { u, l, d: hypot(p.x - wick.x0 - (dx / l) * u, p.z - wick.z0 - (dz / l) * u) };
}
// It runs past them, not through them: the way to a place just beside them, on the nearer side
export function passing(e, p, wide = 1.5) {
  const d = hypot(p.x - e.x, p.z - e.z), ang = Math.atan2(p.x - e.x, p.z - e.z);
  return { yaw: ang + Math.asin(min(0.6, wide / max(d, 0.01))) * (e.ph > 4.5 ? 1 : -1), len: d + 5 };
}
// Whoever is the strongest within reach, if they are not lit already
export function champion(thief, foes, range = 15) {
  let best = null, most = 0;
  for (const f of foes) {
    if (f === thief || f.dead || f.enter || f.horde || f.born > 0 || f.emp > 0 || f.kind === 'wisp' || f.kind === 'boss' || f.kind === 'lampthief' || hypot(f.x - thief.x, f.z - thief.z) > range) continue;
    const v = f.max * (f.pack === thief.pack ? 1.5 : 1);
    if (v > most) [most, best] = [v, f];
  }
  return best;
}
// The Knight's shield: a blow on hot wax goes through all of it at once
export const cracks = (soft, mult) => soft > 0 && mult >= 1.5;
