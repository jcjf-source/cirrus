// Only the first voyage to Aurelienne needs a preparation reminder.
// Keep established crews, Practice and any save problem out of this lesson.
export function openingRetryHint(g, shortcut) {
  const { s, report } = g;
  if (g.dev || g.saveIssue || g.readOnly || !s.first || s.finished || s.clears ||
      s.node !== 'shelf.arrival' || s.boss !== 'aurelienne' ||
      !report?.prologue || !report.court || Object.keys(g.conquest.records).length) return '';
  const open = (id, touch) => g.in.touch ? touch : 'press ' + shortcut(id);
  if (s.pts) return 'After rising, ' + open('stars', 'tap your level') + ' to spend ' +
    s.pts + (s.pts === 1 ? ' star.' : ' stars.');
  if (s.bag.some(it => g.better(it))) return 'After rising, ' + open('gear', 'open Gear') + ' to check your upgrades.';
  if (s.lvl > 2 && !Object.values(s.mods).some(Boolean))
    return 'After rising, ' + open('arts', 'open Skills') + ' to shape a move for free.';
  return '';
}

// Has the player left the court? In a hall the court is the whole room, whatever its shape.
export const outside = (g, B) => B.hall ? g.world.platformAt(g.p.x, g.p.z) !== g.bossAt : Math.hypot(g.p.x - B.x, g.p.z - B.z) > B.r + 1;

// The mandatory defense uses the same court boundary as its hazards and
// victory check. Optional altars elsewhere on a voyage keep their own rules.
export function altarPaused(g) {
  const o = g.objective;
  return !!(o?.local && o.key === 'watch' && g.shrine?.on && outside(g, o.B));
}

// The first approach has optional urns or boughs. The required pair is
// at the court, so don't show the court's instructions on the way there.
export function routeStatus(g) {
  const { node, objective, shrine, parade, bossAt, world } = g;
  if (g.bossDead || g.boss || g.cine || g.run ||
      !['shelf', 'orchards', 'lamps', 'stair'].includes(node.realm)) return '';
  // The Tide counts the small creatures. Its guards can still be fighting
  // after the counter disappears and must fall before the island clears.
  if (g.tide) {
    if (g.tide.left !== 0 || g.tide.store) return '';
    let guards = 0, last;
    for (const e of g.foes) if (e.pack === 'tide' && !e.horde && !e.dead) {
      guards++;
      last = e;
    }
    if (guards > 1) return 'Defeat the guards · ' + guards + ' left';
    if (last) return last.elite ? 'Defeat the champion' : 'Defeat the last guard';
    return '';
  }
  if (objective) {
    if (objective.drill) return '';
    if (altarPaused(g)) return 'Return to the altar · Timer paused';
    if (objective.caption) return '';
    if (objective.key === 'watch' && shrine?.done === 'lost')
      return 'Return to the altar to try again';
    if (objective.key === 'watch' && shrine && !shrine.on && !shrine.done)
      return g.fighting() ? 'Defeat the attackers to wake the altar' : 'Stand beside the altar to wake it';
    if (objective.key === 'east' && parade?.lost && !parade.done)
      return 'Escaped · Clear the escort to try again';
    return '';
  }
  if (g.paths) return g.hallStatus();
  // Layout places the dock first, then the numbered approach, then the
  // court. Any optional vault follows it and never counts as an island.
  const total = bossAt - 1;
  const here = g.here < 0 ? g.stood : g.here;
  if (total < 1 || here == null || here === bossAt) return '';
  if (here === g.chest?.v) {
    if (g.chest.open) return 'Vault open · Return across the bridge';
    if (g.here < 0) return 'Follow the gold tip to rejoin the route';
    return g.foes.some(e => !e.dead && e.plat === here) ? 'Defeat the vault guards' : 'Walk to the chest';
  }
  if (!here) {
    if (g.s.first && !g.cleared[0]) return '';
    return g.fighting() ? 'Clear the landing' : 'Follow the gold tip at your feet';
  }
  const island = `Island ${here}/${total}`;
  if (shrine?.i === g.here) {
    if (shrine.on) return `Guard the altar · ${Math.ceil(shrine.left)}s · ${Math.ceil(shrine.hp / shrine.max * 100)}%`;
    if (!shrine.done && Math.hypot(g.p.x - shrine.x, g.p.z - shrine.z) < 7 && !g.fighting())
      return 'Optional · Stand beside the altar to wake it';
  }
  if (parade?.on && parade.i === g.here && !parade.done && !parade.lost)
    return 'Optional · Ambush the procession';
  if (here === 1 && world.relics) {
    const relics = world.relics;
    let broken = 0;
    for (const q of relics) if (q.fx.dead) broken++;
    if (broken > 0 && broken < relics.length) {
      const what = node.realm === 'shelf' ? 'urns' : 'boughs';
      return `${island} · Optional ${what} ${broken}/${relics.length}`;
    }
  }
  return g.fighting() ? island : island + ' · Follow the gold tip';
}
