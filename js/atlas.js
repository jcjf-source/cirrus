// The chart is shared. The tier a hero can attempt and the island underfoot are personal.
// Record the best *displayed* tier so a tier-one clear is truthy.
import { REALMS, OMENS, realmById } from './realms.js';
import { siteName, siteObjective } from './sites.js';
import { COURTS, BEYOND } from './roster.js';
import { TROPHIES } from './trophies.js';

export const ROUTES = [
  ['arrival', 'Landing', []],
  ['west', 'Vanquish', ['arrival']],
  ['watch', 'Altar', ['west']],
  ['a', 'Duel', ['watch']],
  ['east', 'Procession', ['arrival']],
  ['tide', 'The Tide', ['east']],
  ['b', 'Duel', ['tide']],
  ['gate', 'Honour guard', ['a', 'b']],
  ['ruler', 'Ruler', ['gate']],
  ['hunt', 'Bounty', ['a', 'b']],
  ['clue', 'Riddle', ['ruler']],
  ['secret', 'Secret', ['clue']],
];

export const OBJECTIVES = {
  arrival: 'Clear the landing party in the citadel.',
  west: 'Survive two waves in the citadel.',
  watch: 'Wake the altar and guard it for 28 seconds.',
  east: 'Intercept the procession in the citadel. Let none escape.',
  tide: 'Hold the citadel until the Tide goes out.',
  gate: 'Defeat the two champions guarding the way.',
  clue: 'Clear the wardens and follow the three signs in order.',
};

export const objectiveText = (node) => siteObjective(node) ?? OBJECTIVES[node.key];

// The three gold signs on a clue site are numbered clockwise from the far side.
const sites = {
  shelf: ['Halcyon Steps', 'Fountain Court', 'The Empty Basin', 'Honour Guard', 'The Aviary', 'The Stair of Guests', '231'],
  orchards: ['First Harvest', 'The Trellis', 'The Offering Tree', 'Ripe Avenue', 'Seedbed', 'The Long Table', '312'],
  lamps: ['The Tithe Door', 'Waxworks', 'The Last Wick', 'The Vigil', 'The Processional', 'The Unlit Nave', '132'],
  stair: ['First Breath', 'The Rehearsal', 'Choir Loft', 'The Bell Walk', 'The Belfry', 'Final Refrain', '321'],
  sea: ['Salt Harbour', 'The Mooring', 'Anchor Watch', 'Pearl Divers', 'The Breakwater', 'Admiralty Pier', '213'],
  hours: ['The First Dial', 'Borrowed Time', 'The Loan Office', 'Clock Street', 'The Long Swing', 'Noon Gate', '123'],
  ivory: ['The Causeway', 'The Parade', 'Regimental Chapel', 'The Sword Rack', 'The Lists', 'Audience Court', '312'],
  foundry: ['Iron Apron', 'The Hammer', 'The Die', 'Hot Metal', 'Cooling Ponds', 'The Launch Rails', '132'],
  archive: ['Admissions', 'The Stacks', 'The Catalogue', 'The Reading Room', 'The Bindery', 'The Margins', '231'],
  winter: ['Fresh Snow', 'The Footpath', 'Burial Ground', 'The Pilgrimage', 'The Ice House', 'The Last Aisle', '213'],
  garden: ['Two Shadows', 'The Hothouse', 'The Sun Trap', 'The Cuttings', 'Grafting Beds', 'The Sundial', '321'],
  unsetting: ['The Last Port', 'Daybreak', 'The Skyline', 'The Golden Road', 'The Feast', 'The Last Bell', '123'],
};
const sets = ['condemned', 'storm', 'butcher', 'vigil'];
const fragments = ['verse', 'ash', 'splinter'];
const build = (realm, i) => {
  const { id } = realm,
    [landing, west, a, east, b, gate, signs] = sites[id],
    names = [landing, west, 'Keep It Dark', a, east, 'High Water', b, gate, 'The Citadel', 'The Warrant', 'Three Signs', 'Behind the Veil'],
    [first, second, hunt, secret, ruler] = COURTS[id],
    bosses = { a: first, b: second, hunt, secret, ruler };
  return ROUTES.map(([key, type, prev], j) => {
    const boss = bosses[key],
      set = sets[(i + (['east', 'tide', 'b'].includes(key) ? 1 : key === 'hunt' ? 2 : key === 'secret' ? 3 : 0)) % 4],
      fragment = ({ arrival: id === 'shelf' ? 'verse' : undefined,
        a: fragments[(i + 1) % 3], b: fragments[(i + 2) % 3], ruler: fragments[i % 3] })[key],
      omens = [fragment || realm.omens[j % realm.omens.length]];
    if (key === 'hunt' || key === 'secret') omens.push(realm.omens[(j + 1) % realm.omens.length]);
    return {
      id: id + '.' + key, realm: id, key, name: siteName(id + '.' + key, names[j]), type, boss, set, fragment, omens,
      baseThreat: i + (['gate', 'ruler', 'hunt', 'secret'].includes(key) ? 1 : 0),
      eclipse: key === 'secret' ? fragments[i % 3] : undefined,
      prev: prev.map((p) => id + '.' + p), signs: key === 'clue' ? signs : undefined,
      pal: realm.pals[j % realm.pals.length],
    };
  });
};
export const REGIONS = Object.fromEntries(REALMS.map((r, i) => [r.id, build(r, i)]));
export const TRIALS = BEYOND.map((boss, i) => ({
  id: 'beyond.' + boss, realm: ['shelf', 'sea', 'stair', 'ivory', 'archive', 'unsetting'][i],
  key: 'beyond', type: 'Trial', name: 'The Beyond', boss, set: sets[i % 4],
  baseThreat: [4, 5, 6, 12, 13, 14][i],
  omens: [OMENS[i].id, OMENS[i + 6].id], pal: ['halcyon', 'lilac', 'reliquary', 'noon', 'cloister', 'dusk'][i],
}));
export const DESCENT = {
  id: 'lamps.descent', realm: 'lamps', key: 'descent', type: 'The Descent',
  name: 'The Descent', boss: 'lamp', set: 'vigil', omens: ['ash'], pal: 'cloister', limit: 360, baseThreat: 3,
};
export const clockTime = (seconds) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
export const NODES = Object.fromEntries([...Object.values(REGIONS).flat(), ...TRIALS, DESCENT].map((n) => [n.id, n]));

// A hero's chosen tier (or Descent depth) is an offset. Records and unlocks
// keep that offset so escalating the campaign never unlocks tiers by itself.
// As with tiers, the first threat level is zero internally and one on screen.
export const threatLevel = (node, tier) => node.baseThreat + tier;

// Normal voyages stop in the Orchards. Practice is attached to a fresh
// in-memory chart, never to a field an import could carry into a real crew.
const playerRealms = REALMS.slice(0, 2);
const playerNodes = new Set(playerRealms.flatMap(r => REGIONS[r.id].map(n => n.id)));
const playerBosses = new Set(playerRealms.flatMap(r => COURTS[r.id]));
const practiceCharts = new WeakSet();
export const finalRealm = playerRealms.at(-1).id;
export const realmsFor = c => practiceCharts.has(c) ? REALMS : playerRealms;
export const inCampaign = (c, n) => !!n && (practiceCharts.has(c) || playerNodes.has(n.id));
export const availableBoss = (c, id) => practiceCharts.has(c) || playerBosses.has(id);
export const campaignComplete = c => !practiceCharts.has(c) && !!c.records[finalRealm + '.ruler'];

export function chart({ practice = false } = {}) {
  const c = { records: {}, opened: [], carried: [], fragments: [], eclipses: [], bound: false, hunts: [] };
  if (practice) practiceCharts.add(c);
  return c;
}

// Check the destination itself as well as its realm. A Beyond trial can
// borrow a Shelf stage, and a pre-chart save can name its own arrival boss.
export function playableVoyage(c, v) {
  const n = v && NODES[v.node];
  if (!inCampaign(c, n) || n.realm !== v.realm) return false;
  if (v.length === null) return n.key === 'arrival' && availableBoss(c, v.boss);
  return (v.boss ?? null) === (n.boss ?? null);
}
export function openRealm(c, id) {
  const realms = realmsFor(c), i = realms.findIndex(r => r.id === id);
  return i >= 0 && (i === 0 || c.opened.includes(id) || !!c.records[realms[i - 1].id + '.ruler']);
}
export function gate(c, n) {
  if (!inCampaign(c, n)) return 'Outside the current campaign';
  const won = (id) => !!c.records[id];
  if (won(n.id)) return '';
  if (n.key === 'beyond') {
    const how = {
      collector: [c.carried.length >= 3, 'Carry the sun to victory in three realms'],
      shipbreaker: [c.hunts.length >= 3, 'Claim three different bounties'],
      below: [c.bound, 'Bind a flame and defeat Ignace in the Descent'],
      seat: [REALMS.every((r) => won(r.id + '.ruler')), 'Defeat every realm ruler'],
      cartographer: [REALMS.every((r) => won(r.id + '.secret')), 'Defeat every secret boss'],
      nightfall: [TRIALS.slice(0, -1).every((t) => won(t.id)), 'Complete the other five trials'],
    }[n.boss];
    return how[0] ? '' : how[1];
  }
  if (n === DESCENT) return won('lamps.ruler') ? '' : 'Defeat Ignace in the Thousand Lamps';
  if (!openRealm(c, n.realm)) {
    const i = REALMS.indexOf(realmById[n.realm]);
    return 'Complete ' + REALMS[i - 1].name;
  }
  if (n.key === 'hunt') return n.prev.every(won) ? '' : 'Win both branch duels';
  if (!n.prev.length || n.prev.some(won)) return '';
  if (n.key === 'clue') return 'Defeat the realm ruler';
  return n.prev.length === 2 ? 'Win either branch duel' : 'Complete ' + NODES[n.prev[0]].name;
}

export function nextNode(c, realm, stay = false) {
  const realms = realmsFor(c);
  if (!realms.includes(realmById[realm])) realm = openRealm(c, finalRealm) ? finalRealm : realms[0].id;
  const nodes = REGIONS[realm], won = (n) => c.records[n.id];
  if (!stay && won(nodes[8])) {
    const next = realms[realms.indexOf(realmById[realm]) + 1];
    if (next && !c.records[next.id + '.arrival']) return REGIONS[next.id][0];
  }
  // Once a branch has been chosen, keep following it until the ruler falls.
  const order = [8, 7, 3, 6, 2, 5, 1, 4, 0, 9, 10, 11];
  return order.map((i) => nodes[i]).find((n) => !won(n) && !gate(c, n)) || nodes[8];
}

// Only new departures use these counts. A saved voyage keeps its own length.
const approaches = {
  shelf:    { mission: 3, duel: 4, ruler: 5 },
  orchards: { mission: 4, duel: 5, ruler: 6 },
};
export function approachLength(c, node) {
  if (node === DESCENT) return 3;
  if (node.boss && (c.records[node.id] || ['hunt', 'secret', 'beyond'].includes(node.key))) return 0;
  const lengths = approaches[node.realm];
  if (!lengths) return node.boss ? 2 : 1;
  if (node.key === 'ruler') return lengths.ruler;
  return node.boss ? lengths.duel : lengths.mission;
}

export function voyageOmens(node, relight) {
  const omens = node.omens.slice();
  if (relight && node !== DESCENT) {
    const extra = TROPHIES[node.boss]?.omen || realmById[node.realm].omens.find((o) => !omens.includes(o));
    omens.push(extra);
  }
  return omens;
}

export function voyage(c, hero, node, tier, relight, seed = 1 + Math.floor(Math.random() * 1e9)) {
  node = NODES[node?.id];
  if (!node || gate(c, node)) return null;
  const omens = voyageOmens(node, relight), descent = node === DESCENT;
  tier = Math.max(0, Math.min(descent ? hero.depth : hero.best, Math.floor(tier) || 0));
  return {
    node: node.id, realm: node.realm, boss: node.boss || null, tier, omens, seed, pal: node.pal,
    difficulty: descent ? hero.difficulty : tier,
    sun: descent ? null : relight ? 'relight' : 'carry',
    length: approachLength(c, node),
  };
}

// Shared by the voyage preview and payout. The first win belongs to the crew.
export function setChance(node, cleared, relight) {
  if (node === DESCENT) return 0;
  const duel = node.key === 'a' || node.key === 'b';
  if (duel && !cleared) return 1;
  if (relight) return 0.6;
  return duel ? 0.4 : 0;
}

// Where the chart sets the tier when a site is picked. New ground keeps the
// hero's own choice, since threat already rises along the campaign. A beaten
// boss starts one tier above the best clear, unless this hero has just been
// replaying it lower than that on purpose.
export function startTier(c, hero, node) {
  const next = Math.min(hero.best, c.records[node.id] || 0);
  if (!node.boss || node === DESCENT || (hero.node === node.id && hero.tier + 1 < next)) return hero.difficulty;
  return Math.max(hero.difficulty, next);
}

// Called once, when rewards are paid. A rematch may improve a record but never closes a path.
export function record(c, hero, run) {
  if (!playableVoyage(c, hero)) return null;
  const node = NODES[hero.node], first = !c.records[node.id],
    add = (list, id) => { if (!list.includes(id)) list.push(id); };
  c.records[node.id] = Math.max(c.records[node.id] || 0, hero.tier + 1);
  if (node === DESCENT) {
    const depth = hero.tier + 1;
    const fast = run.seconds <= DESCENT.limit;
    if (fast) hero.depth = Math.max(hero.depth, depth);
    hero.times[depth] = Math.min(hero.times[depth] ?? Infinity, Math.ceil(run.seconds));
    if (run.bound) c.bound = true;
    const eclipse = c.fragments.find((id) => !c.eclipses.includes(id));
    if (eclipse) c.eclipses.push(eclipse);
    return { node, first, fast, eclipse };
  }
  const opened = hero.tier + 1 > hero.best ? hero.tier + 2 : 0; // the tier this win unlocks, as shown on screen
  hero.best = Math.max(hero.best, hero.tier + 1);
  if (hero.sun === 'carry') add(c.carried, node.realm);
  if (node.key === 'hunt') add(c.hunts, node.id);
  const { fragment, eclipse } = node;
  const discovered = fragment && !c.fragments.includes(fragment);
  if (fragment) add(c.fragments, fragment);
  if (eclipse) add(c.eclipses, eclipse);
  return { node, first, opened, learned: discovered ? fragment : null };
}
