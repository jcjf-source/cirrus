// Explore's painted stages. Keep the chart site, camera and scenery together.
// Only a stage in the selected realm's catalogue can request a module.
import { NODES, voyage } from './atlas.js';
import { grounds, painted, planner, ways } from './hall_plan.js';

const catalogue = (realm, first, entries) => entries.map(([key, slug, title], i) =>
  ({ key, slug, title, node: realm + '.' + key, seed: first + i }));

const lamps = catalogue('lamps', 301, [
  ['arrival', 'tithe-door', 'The Tithe Door'], ['west', 'waxworks', 'The Waxworks'], ['watch', 'last-taper', 'The Last Taper'],
  ['a', 'sister-wick', 'Sister Wick’s Court'], ['east', 'vigil', 'The Vigil'], ['tide', 'spindle', 'The Spindle'],
  ['b', 'wax-bailiff', 'Wax-Bailiff’s Court'], ['gate', 'unlit-nave', 'The Unlit Nave'], ['hunt', 'snuffer', 'The Snuffer’s Court'],
  ['clue', 'shadow-play', 'The Shadow Play'], ['secret', 'uncounted-soul', 'The Uncounted Soul’s Court'],
]);
const stair = catalogue('stair', 401, [
  ['arrival', 'first-breath', 'First Breath'], ['west', 'rehearsal', 'The Rehearsal'], ['watch', 'open-book', 'The Open Book'],
  ['a', 'precentor', 'The Precentor'], ['east', 'bell-walk', 'The Bell Walk'], ['tide', 'pendulum', 'The Pendulum'],
  ['b', 'belfry', 'Bell Without a Tongue'], ['gate', 'final-refrain', 'Final Refrain'], ['ruler', 'evensong', 'Evensong'],
  ['hunt', 'glass-soloist', 'The Glass Soloist'], ['clue', 'silent-keys', 'The Silent Keys'], ['secret', 'rest', 'The Rest'],
]);

// Keep the addresses and seeds of the original mission layouts. The map
// can swap between the two sets of floors without changing the chart site.
const ivory = catalogue('ivory', 1421, [
  ['arrival', 'causeway', 'The Causeway'], ['west', 'parade', 'The Parade'], ['watch', 'keep-it-dark', 'Keep It Dark'],
  ['a', 'regimental-chapel', 'The Standard Bearer'], ['east', 'sword-rack', 'The Sword Rack'], ['tide', 'high-water', 'High Water'],
  ['b', 'lists', 'The King’s Measure'], ['gate', 'audience-court', 'Audience Court'], ['ruler', 'citadel', 'Sorrel, the First to Kneel'],
  ['hunt', 'warrant', 'The Last Juror'], ['clue', 'three-signs', 'Three Signs'], ['secret', 'behind-the-veil', 'The Empty Armour'],
]);

const books = { lamps, stair, ivory };
const styles = { lamps: 'hall', stair: 'choir', ivory: 'palace' };
export const stagesFor = realm => Object.hasOwn(books, realm) ? books[realm] : [];
export const stageOf = (realm, slug) => stagesFor(realm).find(s => s.slug === slug);

export function hallVoyage(account, realm, slug) {
  const s = stageOf(realm, slug);
  const v = s && voyage(account.chart, account.heroes[account.active], NODES[s.node], 0, false, s.seed);
  return v ? { ...v, hall: s.slug, pal: styles[realm], walk: true, first: false, omens: [] } : null;
}

const loaded = new Map();
export const hallOf = lay => loaded.get(stageOf(lay.realm, lay.hall));

export async function fetchHall(v) {
  const stage = stageOf(v.realm, v.hall);
  if (!stage) throw Error('Unknown stage for ' + v.realm);
  const { slug } = stage;
  if (v.realm === 'ivory') {
    loaded.set(stage, await import('./palace/route.js'));
    return true;
  }
  if (v.realm === 'stair') {
    loaded.set(stage, await import('./choir/route.js'));
    return true;
  }
  const { fetchProps, fetchStage } = await import('./realmprops.js');
  const [ready, own, hall] = await Promise.all([fetchProps('halls'), fetchStage(slug), import(`./halls/${slug}.js`)]);
  loaded.set(stage, hall);
  return ready && own;
}

export function hallLayout(v) {
  if (v.realm === 'ivory') return hallOf(v).plan(ivory, v.hall);
  if (v.realm === 'stair') return hallOf(v).climb(stair, v.hall);
  const s = stageOf(v.realm, v.hall), o = planner();
  hallOf(v).plan(o);
  ways(o);
  const view = { ...o.view, shot: o.view.shot && painted(o.view.shot) };
  return { P: o.P, B: o.B, view, ground: grounds(o), start: o.start, seed: s.seed, realm: v.realm,
    venue: v.boss || v.realm, court: v.boss, name: s.title, walking: true, hall: s.slug };
}
