// Champions use the same model, move set and encounter as their pack.
// Scale by silhouette. Tiny fliers need the biggest increase. A Bellbearer
// is already tall enough for its bell to reach the top of a phone.
const scale = {
  votary: 1.75, choir: 2, hart: 1.7, candle: 1.8, weaver: 1.8,
  sentinel: 1.55, solarius: 1.55, seraph: 1.7, bellbearer: 1.5,
  usher: 1.7, keeper: 1.55, mason: 1.75,
  cherub: 2, gardener: 1.75, graft: 1.55,
  porter: 1.55, wickrunner: 1.85, waxknight: 1.55, lampthief: 1.8,
  prefect: 1.65, page: 1.8, imp: 1.9, stall: 1.5,
};
export const CHAMPION_KINDS = Object.keys(scale);
export const championScale = kind => Object.hasOwn(scale, kind) ? scale[kind] : 1;

// Keep the core body targetable at its new size. Outstretched wings and
// weapons should not block a bridge. A swing uses the same factor for the
// floor warning and for the attack, with room left to dodge at the rim.
export const championRadius = (kind, base) => Math.min(1.5, base * championScale(kind));
export const championReach = e => e.elite ? Math.min(1.4, 1 + (championScale(e.kind) - 1) * 0.5) : 1;

// These are the original pack leaders in deployment order. Keep the
// prologue, vaults and named encounters faithful to their authored roles.
const leaders = ['usher', 'cherub', 'porter', 'waxknight', 'wickrunner', 'lampthief', 'prefect', 'stall', 'page', 'imp',
  'votary', 'seraph', 'hart', 'choir', 'weaver'];

export function packChampion(pack, { first, named, procession } = {}, random = Math.random) {
  const leader = leaders.find(kind => pack[kind] > 0);
  if (pack.lead) return leader;
  if (first) return;
  if (named || pack.swarm || pack.crowd) return procession ? leader : undefined;
  if (!leader && !procession) return;

  // Reuse the ordinary 26% roll to choose one fighter from the authored
  // counts. The heaviest three carry enough life to take over a wave
  // on their own, so each has a quarter of a normal fighter's weight.
  const chance = procession ? 1 : 0.26, roll = random();
  if (roll >= chance) return;
  const kinds = CHAMPION_KINDS.filter(kind => pack[kind] > 0);
  const weight = kind => pack[kind] * (kind === 'solarius' || kind === 'bellbearer' || kind === 'stall' ? 0.25 : 1);
  let ticket = roll / chance * kinds.reduce((n, kind) => n + weight(kind), 0);
  for (const kind of kinds) {
    ticket -= weight(kind);
    if (ticket < 0) return kind;
  }
}
