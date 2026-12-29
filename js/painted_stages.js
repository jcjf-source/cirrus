// Explore's painted stages. Keep the chart site, camera and scenery together.
// Only a stage in the selected realm's catalogue can request a module.
import { NODES, voyage } from './atlas.js';
import { grounds, painted, planner, ways } from './hall_plan.js';
import { sunken } from './court/plan.js';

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
// The slugs, places and seeds that Explore's links have always had
const hours = catalogue('hours', 1401, [
  ['arrival', 'first-dial', 'The First Dial'], ['west', 'borrowed-time', 'Borrowed Time'], ['watch', 'keep-it-dark', 'Keep It Dark'],
  ['a', 'loan-office', 'The Borrower'], ['east', 'clock-street', 'Clock Street'], ['tide', 'high-water', 'High Water'],
  ['b', 'long-swing', 'The Pendulum Twins'], ['gate', 'noon-gate', 'Noon Gate'], ['ruler', 'citadel', 'Meridian, the Stolen Noon'],
  ['hunt', 'warrant', 'The Late Courier'], ['clue', 'three-signs', 'Three Signs'], ['secret', 'behind-the-veil', 'Yesterday’s Champion'],
]);

const lists = { lamps, stair, hours };
export const stagesFor = realm => Object.hasOwn(lists, realm) ? lists[realm] : [];
export const stageOf = (realm, slug) => stagesFor(realm).find(s => s.slug === slug);

export function hallVoyage(account, realm, slug) {
  const s = stageOf(realm, slug);
  const v = s && voyage(account.chart, account.heroes[account.active], NODES[s.node], 0, false, s.seed);
  return v ? { ...v, hall: s.slug, pal: realm === 'stair' ? 'choir' : realm === 'hours' ? 'court-' + s.slug : 'hall', walk: true, first: false, omens: [] } : null;
}

const loaded = new Map();
export const hallOf = lay => loaded.get(stageOf(lay.realm, lay.hall));

export async function fetchHall(v) {
  const stage = stageOf(v.realm, v.hall);
  if (!stage) throw Error('Unknown stage for ' + v.realm);
  const { slug } = stage;
  if (v.realm === 'stair') {
    loaded.set(stage, await import('./choir/route.js'));
    return true;
  }
  if (v.realm === 'hours') {
    loaded.set(stage, await import(`./court/stages/${slug}.js`));
    return true;
  }
  const { fetchProps, fetchStage } = await import('./realmprops.js');
  const [ready, own, hall] = await Promise.all([fetchProps('halls'), fetchStage(slug), import(`./halls/${slug}.js`)]);
  loaded.set(stage, hall);
  return ready && own;
}

export function hallLayout(v) {
  if (v.realm === 'stair') return hallOf(v).climb(stair, v.hall);
  const s = stageOf(v.realm, v.hall), o = planner();
  hallOf(v).plan(o);
  ways(o);
  const view = { ...o.view, shot: o.view.shot && painted(o.view.shot) };
  const ground = o.sink ? sunken(grounds(o), o.sink) : grounds(o);
  return { P: o.P, B: o.B, view, ground, sink: o.sink, start: o.start, seed: s.seed, realm: v.realm,
    venue: v.boss || v.realm, court: v.boss, name: s.title, walking: true, hall: s.slug };
}
