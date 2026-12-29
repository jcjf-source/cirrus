// A pin selects a suit or a particular repeatable item, never a reward
// amount. Derive every stop and piece again from authoritative game data.
// Both realms have the same public forks. No pin can reveal a hidden court.
import { NODES, openRealm } from './atlas.js';
import { missingSetPieces } from './items.js';
import { pathSet } from './set_catalogue.js';
import { ROLL_TARGETS } from './gear_family.js';

const routes = {
  sunkeep:    ['west','watch','a','gate'],
  breach:     ['east','tide','b','ruler'],
  roseglass:  ['east','watch','a','hunt'],
  loom:       ['west','tide','b','gate'],
  parallax:   ['west','east','b','hunt'],
  wake:       ['tide','watch','a','ruler'],
  turnkey:    ['west','watch','a','ruler'],
  portcullis: ['east','tide','b','gate'],
  noonglass:  ['east','watch','a','gate'],
  foxfire:    ['west','tide','b','hunt'],
  eyrie:      ['east','tide','b','hunt'],
  mews:       ['west','watch','a','gate'],
  belfry:     ['east','tide','b','gate'],
  wayfarer:   ['west','watch','a','hunt'],
  bloodglass: ['west','east','a','ruler'],
  pyre:       ['watch','tide','b','gate'],
  censure:    ['west','watch','a','gate'],
  blackmail:  ['east','tide','b','hunt'],
};
export const pieceKey = p => 'set.' + p.set + '.' + p.slot + '.' + p.base;
export function huntRealm(c, hero) {
  return hero?.realm === 'orchards' && openRealm(c,'orchards') ? 'orchards' : 'shelf';
}
export function huntSite(set, piece, realm) {
  const i = set.pieces.findIndex(p => p.slot === piece.slot);
  return NODES[realm + '.' + routes[set.id][i]];
}
export function suitHunt(key, hero) {
  if (typeof key !== 'string') return;
  const [kind, id, extra] = key.split('/');
  if (extra !== undefined) return;
  const exact = kind === 'piece' && ROLL_TARGETS.get(id);
  const set = pathSet(kind === 'path' ? id : exact?.set);
  if (!set || hero && set.job !== hero.job) return;
  const pool = exact ? [exact] : hero ? missingSetPieces(hero, set) : set.pieces;
  return { set, pool, exact };
}
// A whole-suit hunt can be done in any order. An exact piece stays pinned
// even after the first clear for another roll or a higher item level.
export function huntReward(hero, node) {
  if (!node || !['shelf','orchards'].includes(node.realm)) return;
  const hunt = suitHunt(hero.lootPin, hero);
  return hunt?.pool.find(p => huntSite(hunt.set,p,node.realm) === node);
}
export function finishHunt(hero) {
  if (!hero.lootPin?.startsWith('path/')) return;
  const hunt = suitHunt(hero.lootPin, hero);
  if (hunt && !hunt.pool.length) {
    delete hero.lootPin;
    return hunt.set;
  }
}
export function announceHunt(g) {
  const complete = finishHunt(g.s);
  if (complete) g.after?.(2.5, () => g.ui.toast('Set complete · ' + complete.name, 4000));
  return complete;
}
export function validHunt(key, hero) {
  if (typeof key !== 'string') return false;
  if (key.startsWith('path/')) return !!suitHunt(key, hero)?.pool.length;
  if (!key.startsWith('piece/')) return true;
  const set = pathSet(ROLL_TARGETS.get(key.slice(6))?.set);
  return !set || set.job === hero.job;
}
