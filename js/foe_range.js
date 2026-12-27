export const CHASE_RANGE = 26;
export const LOST_AFTER = 5;

// In the Orchards on touch, the visibility boundary is also the pursuit
// boundary. A hidden foe gets no more AI ticks, so it must release combat
// here or it can block the route marker and altar from several islands away.
export function updateFoeRange(g, e) {
  const range = g.in.touch && !g.hang ? CHASE_RANGE : 34;
  if (e.pd < range || e.kind === 'boss' || e.leader?.kind === 'boss' || e.st === 'march') return true;
  // A vault starts outside the rim. Freezing its first frame can strand a
  // Tide champion even with the player standing inside that same arena.
  if (e.enter && g.here >= 0 && (e.home ?? e.plat) === g.here) return true;
  if (e.st !== 'idle') {
    g.cancel(e);
    e.st = 'idle';
    e.far = 0;
  }
  return false;
}

// A crowd can cross bridges. Give it time to catch up, but a straggler on
// a previous island must eventually stop pursuing. Encounter packs, altar
// attackers and anything sharing the player's island keep their own rules.
export function updateCrowdRange(g, e, dt) {
  if (e.pd <= CHASE_RANGE || e.st !== 'chase' || g.here < 0 || e.on === g.here ||
      g.boss || e.plat < 0 || e.plat === g.bossAt || e.prey?.on ||
      e.pack === 'tide' || e.pack === 'boss' || e.pack === 'parade' || e.pack === 'court') {
    e.far = 0;
    return;
  }
  e.far += dt;
  if (e.far < LOST_AFTER) return;
  e.st = 'idle';
  e.far = 0;
}
