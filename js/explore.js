// These are walks through the actual worlds. The route lives entirely in
// a temporary Practice crew and never grants a clear or changes a save.
import { NODES, REGIONS, voyage } from './atlas.js';
import { REALMS } from './realms.js';
import { routes } from './walk_routes.js';

const walks = {
  shelf:    [11, 'The quay', 'Harbour gardens', 'The arcade', 'The upper walk', 'The forecourt'],
  orchards: [235, 'Porcelain dock', 'The fork', 'Pear walk', 'Blossom walk', 'The orchard', 'The terrace'],
  lamps:    [235, 'The tithe door', 'The nave', 'The crossing', 'The chancel'],
  stair:    [264, 'First landing', 'The choir stalls', 'The bell walk', 'The upper balcony'],
  sea:      [419, 'The mooring', 'Salt flats', 'The broken keel', 'The shallows', 'The ship graveyard'],
  hours:    [602, 'First strike', 'The astrolabe', 'The pendulum', 'The galleria', 'The sundial', 'Last light'],
};
export const walksInOrder = REALMS;
export const walkRealm = id => walksInOrder.find(r => r.id === id);

export function walkSite(id, court) {
  if (!walkRealm(id)) return null;
  return REGIONS[id].find(n => n.boss && n.boss === court) || NODES[id + '.ruler'];
}

export function walkVoyage(account, node) {
  const route = walkSite(node?.realm, node?.boss);
  if (!route) return null;
  const plan = routes[route.realm];
  const seed = plan?.seed ?? walks[route.realm][0];
  const length = plan ? plan.stops.length - 3 : walks[route.realm].length - 2;
  const v = voyage(account.chart, account.heroes[account.active], route, 0, false, seed);
  if (!v) return null;
  return { ...v, hall: null, stage: null, walk: true, length, first: false, omens: [] };
}

export function stopName(id, p, index) {
  if (p.stop) return p.stop;
  if (p.boss) return 'The arena';
  if (p.kind === 'vault') return id === 'lamps' ? 'Side chapel' : 'The vault';
  return walks[id][index + 1];
}

// Links number stops as the map does. Ignore stale links if a route changes.
export function walkStop(at, platforms) {
  if (at === 'arena') return platforms.findIndex(p => p.boss);
  return /^[1-9]\d*$/.test(at) && +at <= platforms.length ? +at - 1 : -1;
}

export function walkUrl(realm, court, at, wide = false, look = false, job, stage, mission = false) {
  const node = walkSite(realm, court);
  if (!node) return './';
  const query = new URLSearchParams({ explore: realm });
  if (stage) query.set('stage', stage);
  else if (node.key !== 'ruler') query.set('court', node.boss);
  if (at === 'arena' || Number.isInteger(at) && at > 0) query.set('at', at);
  if (wide) query.set('wide', '');
  if (mission && stage && realm === 'ivory') query.set('mission', '');
  if (look) {
    const outside = look === 'overlook' && (realm === 'stair' || realm === 'ivory' && !mission);
    const detail = realm === 'ivory' && !mission && /^detail-[a-z-]+$/.test(look);
    query.set('look', stage && (outside || detail) ? look : '');
  }
  if (job === 'huntsman' || job === 'penitent') query.set('class', job);
  return '?' + query;
}
