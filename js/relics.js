// One optional ambush on an approach. Loot comes from the guardians.
// Props never go through the kill path and reset with the voyage.
import { sfx } from './audio.js';
import { hitsKnot } from './court_rules.js';
import { breakable, WATER } from './site_pieces.js';
import { freeSpace } from './sites.js';
import { dropFruit } from './harvest.js';
import { HONEY, LEAF } from './orchard_props.js';
import { gap } from './orchard.js';

export function scatterRelics(g) {
  const { node, world, s } = g;
  if (s.first || node.key === 'descent' || !['shelf', 'orchards'].includes(node.realm)) return;
  const i = world.lay.P.findIndex((B, i) => i > 0 && !B.boss && B.kind !== 'vault' && B.kind !== 'dock');
  if (i < 0) return;
  const B = world.lay.P[i], places = [];
  for (let j = 0; j < 3; j++) {
    const a = j * 2 * Math.PI / 3 + 0.5;
    const spot = freeSpace(B, B.x + Math.sin(a) * B.r * 0.66, B.z + Math.cos(a) * B.r * 0.66, world.solids, places);
    if (!spot) return;
    places.push(spot);
  }
  const shelf = node.realm === 'shelf', relics = world.relics = [];
  for (const at of places) breakable(g, relics, at, shelf ? 'urn' : 'bough', (q) => {
    if (!shelf) dropFruit(g, q);
    else {
      g.fx.ring(q.x, q.z, 3.2, WATER, 0.45);
      for (const e of g.foes) {
        if (e.dead || e.enter || e.horde || e.kind === 'boss' || gap(q, e) > 3.2) continue;
        g.cancel(e);
        e.stun = Math.max(1.4, e.stun || 0);
      }
    }
    const n = relics.filter(f => f.fx.dead).length;
    if (n < 3) return g.ui.toast((shelf ? 'Blue urns' : 'Golden boughs') + ' · ' + n + ' / 3');
    const pack = shelf ? { keeper: 1, mason: 1, usher: 1 } : { graft: 1, gardener: 1, maw: 1 };
    g.muster({ ...pack, how: 'beam' }, i, B.x, B.z, { pack: 'hidden' });
    g.ui.banner(shelf ? 'The Night Watch' : 'The Second Picking', 'Something heard the last one break.');
  });
}

export function strikeRelics(g, x, z, r, face) {
  if (g.boss || g.bossDead || g.p.dead) return;
  const o = g.objective;
  if (o?.reflect) o.reflect(x, z, r, face);
  for (const group of [g.world.relics, o?.props]) {
    if (!group) continue;
    for (const q of group) {
      if (q.fx.dead || !hitsKnot(q, x, z, r, face)) continue;
      const broken = q.kind === 'urn' && g.fx.breakProp(q.fx.mesh, 'blueUrn');
      g.fx.kill(q.fx);
      if (!broken) g.fx.shards(q.x, 1.4, q.z, 18, [q.kind === 'urn' ? WATER : LEAF, HONEY, 0xfff5db], 7);
      sfx('shatter', 0.66, g.pan(q.x));
      q.cut(q);
    }
  }
}
