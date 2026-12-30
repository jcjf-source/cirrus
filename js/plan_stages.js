// The stages that are built from a plan of the level editor. The plan is read when somebody comes to visit, so what is saved into its folder
// is what they walk on. Each stage has a file in js/halls that dresses it, and models of its own in js/mesh/halls.
import { decode } from './editor/storage.js';
import { levelFrom } from './plan_level.js';

const cathedral = (name, folder = 'the-' + name) => ({
  plan: 'plans/03-thousand-lamps/' + folder + '/' + folder + '.cirrus.json',
  pal: 'hall', hall: () => import('./halls/cathedral.js'),
});
const stages = {
  'lamps/unlit-nave': cathedral('unlit-nave'),
  'lamps/citadel': cathedral('citadel'),
  'lamps/shadow-play': cathedral('shadow-play'),
  'lamps/behind-the-veil': cathedral('behind-the-veil', 'behind-the-veil'),
  'lamps/tithe-door': {
    plan: 'plans/03-thousand-lamps/the-tithe-door/the-tithe-door.cirrus.json',
    pal: 'tithe', props: 'tithe-door', hall: () => import('./halls/tithe-door.js'),
  },
  'lamps/last-taper': {
    plan: 'plans/03-thousand-lamps/the-last-taper/the-last-taper.cirrus.json',
    pal: 'tithe', props: 'tithe-door', hall: () => import('./halls/last-taper.js'),
  },
  'lamps/waxworks': {
    plan: 'plans/03-thousand-lamps/waxworks/waxworks.cirrus.json',
    // Both workshops use the same carved rails, votives and stores.
    pal: 'hall', props: 'tithe-door', hall: () => import('./halls/waxworks.js'),
  },
  'lamps/last-wick': {
    plan: 'plans/03-thousand-lamps/the-last-wick/the-last-wick.cirrus.json',
    pal: 'hall', props: 'tithe-door', hall: () => import('./halls/last-wick.js'),
  },
};
const key = (realm, slug) => realm + '/' + slug, loaded = new Map();
export const plannedStage = (realm, slug) => (Object.hasOwn(stages, key(realm, slug)) ? stages[key(realm, slug)] : undefined);

export async function fetchPlanned(v) {
  const stage = plannedStage(v.realm, v.stage), { fetchHalls } = await import('./realmprops.js');
  const [doc, hall, ready] = await Promise.all([
    fetch(new URL('../' + stage.plan, import.meta.url), { cache: 'no-cache' }).then((r) => { if (!r.ok) throw Error('No plan for ' + v.stage); return r.json(); }),
    stage.hall(), stage.props ? fetchHalls(stage.props) : true,
  ]);
  loaded.set(stage, { doc: decode(doc), hall });
  return ready;
}
export const hallOf = (lay) => loaded.get(plannedStage(lay.realm, lay.planned))?.hall;
export function plannedLayout(v, title) {
  const { doc, hall } = loaded.get(plannedStage(v.realm, v.stage));
  return buildPlanned(doc, hall, v, title);
}

// Position the working models before the floor compiles their collisions.
// A hall can fit a placeholder to its actual bay without changing the saved drawing.
export function buildPlanned(doc, hall, v, title = doc.name) {
  const lay = levelFrom(hall.fitPlan?.(doc) ?? doc, { seed: v.seed, title, realm: v.realm, court: v.boss });
  lay.planned = v.stage;
  lay.view = hall.view?.(lay);
  return lay;
}
