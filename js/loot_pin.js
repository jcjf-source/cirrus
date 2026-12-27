// A hero remembers one reward. The choice cannot grant access or lock in a
// drop rate. Rebuild the route, sun choice and ownership from the live crew.
import { NODES, REGIONS, DESCENT, gate, inCampaign, openRealm, realmsFor, setChance } from './atlas.js';
import { MYTHICS, SETS, baseName, missingSetPieces } from './items.js';
import { REGIONAL, SIGNATURES } from './spoils.js';
import { TROPHIES, TROPHY_MODS } from './trophies.js';

export const localNodes = Object.keys(REGIONAL).flatMap(id => REGIONS[id]);
export const hiddenCourt = (c, n) => n.key === 'secret' && !!gate(c, n);
export const localPool = id => Object.keys(REGIONAL).find(r => REGIONAL[r].mythics.includes(id));

// A power can be found before the court associated with it is revealed.
export function powerSource(c, id) {
  const region = localPool(id);
  if (!region) return null;
  return localNodes.find(n => SIGNATURES[n.boss]?.myth === id && !hiddenCourt(c, n)) || REGIONS[region][0];
}

// Only use prerequisites from the chart. A bounty needs both branches,
// whereas the gate accepts whichever duel the crew can reach more quickly.
export function pathTo(c, node) {
  if (!gate(c, node)) return [node];
  if (!node.prev) return [];
  if (!openRealm(c, node.realm)) {
    const realms = realmsFor(c);
    const prev = realms[realms.findIndex(r => r.id === node.realm) - 1];
    return prev ? pathTo(c, NODES[prev.id + '.ruler']) : [];
  }
  const paths = node.prev.filter(id => !c.records[id]).map(id => pathTo(c, NODES[id]));
  if (!paths.length || paths.some(p => !p.length)) return [];
  const via = node.key === 'hunt' ? paths.flat() : paths.sort((a, b) => a.length - b.length)[0];
  return [...via, node];
}

// Only the key is saved. Ignore stale or unavailable pins from other versions.
export function lootRoute(c, key) {
  if (typeof key !== 'string') return null;
  const [kind, id, rest] = key.split('/');
  if (!id || rest !== undefined) return null;
  const source = kind === 'power' ? powerSource(c, id) : Object.hasOwn(NODES, id) && NODES[id];
  if (!source || !inCampaign(c, source) || source === DESCENT || hiddenCourt(c, source)) return null;
  let relight = false;
  switch (kind) {
    case 'signature':
      if (!SIGNATURES[source.boss]) return null;
      break;
    case 'trophy':
      if (!TROPHIES[source.boss]) return null;
      relight = true;
      break;
    case 'set': {
      if (!localNodes.includes(source)) return null;
      const won = c.records[source.id];
      relight = setChance(source, won, true) > setChance(source, won, false);
      break;
    }
    case 'power':
      if (!MYTHICS.some(m => m.id === id)) return null;
      break;
    default: return null;
  }
  const [next] = pathTo(c, source);
  if (!next || gate(c, next)) return null;
  return { key, kind, id, source, next, relight: next === source && relight };
}

export function pinProgress(s, { kind, source, id }) {
  const owned = [...Object.values(s.gear), ...s.bag, ...s.parcel];
  const boss = source.boss;
  if (kind === 'set') {
    const set = SETS.find(q => q.id === source.set);
    const missing = missingSetPieces(s, set);
    return { item: missing[0] || set.pieces[0], set: set.id, title: set.name,
      status: missing.length ? `${set.pieces.length - missing.length}/${set.pieces.length} pieces` : 'Complete set' };
  }
  if (kind === 'power') {
    const item = MYTHICS.find(m => m.id === id);
    return { item, myth: id, title: item.name, status: s.codex[id] ? 'Remembered' :
      owned.some(it => it.myth === id) ? 'Owned' : 'Undiscovered' };
  }
  if (kind === 'trophy') {
    const item = TROPHIES[boss], mod = TROPHY_MODS[item.omen];
    const best = owned.reduce((n, it) => it.trophy?.boss === boss ? Math.max(n, it.trophy.roll) : n, 0);
    return { item, title: mod.prefix + ' ' + baseName(item),
      status: best ? `Best +${best}% of +${mod.max}%` : 'Trophy' };
  }
  const item = SIGNATURES[boss];
  return { item, title: item.name, status: owned.some(it => it.signature === boss) ? 'Owned' : '' };
}
