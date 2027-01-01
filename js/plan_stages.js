// The stages that are built from a plan of the level editor. The plan is read when somebody comes to visit, so what is saved into its folder
// is what they walk on. Each stage has a file in js/halls that dresses it, and models of its own in js/mesh/halls.
import { decode } from './editor/storage.js';
import { levelFrom } from './plan_level.js';
import { ports } from './halls/sea/stages.js';
import { courts } from './halls/hours/stages.js';
import { registers, halls } from './halls/realms/stages.js';

const cathedral = (name, folder = 'the-' + name) => ({
  plan: 'plans/03-thousand-lamps/' + folder + '/' + folder + '.cirrus.json',
  pal: 'hall', grey: true, hall: () => import('./halls/cathedral.js'),
});
// The grey levels of greybox/, as they stand on its review page: their size, their floor and their masses, not yet their looks
const grey = (realm, folder, file, pal = 'hall') => ({
  plan: `plans/${realm}/${folder}/${folder}.cirrus.json`, pal, grey: true,
  hall: () => Promise.all([import('./halls/greybox.js'), import(`../greybox/${file}.js`)]).then(([m, level]) => m.greybox(level.default)),
});
// The levels of the Choir Stair, on their way from grey level to finished hall
const stair = (folder, file) => ({ ...grey('04-choir-stair', folder, file, 'organ'), state: 'In progress', hall: () => import(`./halls/stair/${file}.js`) });
const stages = {
  // On its way from grey level to finished hall. It stays off the public site until it is approved
  'lamps/vigil': {
    plan: 'plans/03-thousand-lamps/the-vigil/the-vigil.cirrus.json',
    pal: 'vigil', props: 'tithe-door', grey: true, state: 'In progress', hall: () => import('./halls/vigil.js'),
  },
  'lamps/spindle': {
    plan: 'plans/03-thousand-lamps/the-spindle/the-spindle.cirrus.json',
    pal: 'hall', props: 'tithe-door', grey: true, state: 'In progress', hall: () => import('./halls/spindle.js'),
  },
  'lamps/processional': {
    plan: 'plans/03-thousand-lamps/the-processional/the-processional.cirrus.json',
    pal: 'processional', props: 'tithe-door', grey: true, state: 'In progress', hall: () => import('./halls/processional.js'),
  },
  'lamps/warrant': {
    plan: 'plans/03-thousand-lamps/the-warrant/the-warrant.cirrus.json',
    pal: 'warrant', props: 'tithe-door', grey: true, state: 'In progress', hall: () => import('./halls/warrant.js'),
  },
  'stair/first-breath': stair('first-breath', 'first-breath'),
  'stair/rehearsal': stair('the-rehearsal', 'rehearsal'),
  'stair/open-book': stair('the-open-book', 'open-book'),
  'stair/choir-loft': stair('choir-loft', 'choir-loft'),
  'stair/bell-walk': stair('the-bell-walk', 'bell-walk'),
  'stair/pendulum': stair('the-pendulum', 'pendulum'),
  'stair/belfry': stair('the-belfry', 'belfry'),
  'stair/final-refrain': stair('final-refrain', 'final-refrain'),
  'stair/citadel': stair('the-citadel', 'choir-citadel'),
  'stair/warrant': stair('the-warrant', 'choir-warrant'),
  'stair/silent-keys': stair('the-silent-keys', 'silent-keys'),
  'stair/behind-the-veil': stair('behind-the-veil', 'choir-veil'),
  'lamps/unlit-nave': { ...cathedral('unlit-nave'), pal: 'nave', props: 'tithe-door', state: 'In progress', hall: () => import('./halls/unlit-nave.js') },
  'lamps/citadel': { ...cathedral('citadel'), pal: 'citadel', props: 'tithe-door', state: 'In progress', hall: () => import('./halls/citadel.js') },
  'lamps/shadow-play': { ...cathedral('shadow-play'), pal: 'theatre', props: 'tithe-door', state: 'In progress', hall: () => import('./halls/shadow-play.js') },
  'lamps/behind-the-veil': { ...cathedral('behind-the-veil', 'behind-the-veil'), pal: 'library', props: 'tithe-door', state: 'In progress', hall: () => import('./halls/behind-the-veil.js') },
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
for (const { slug, plan } of ports) {
  stages['sea/' + slug] = { plan, pal: 'brine', grey: true, state: 'In progress', hall: () => import('./halls/sea.js') };
}
for (const { slug, plan, art } of courts) {
  stages['hours/' + slug] = { plan, pal: 'meridian', grey: true, state: art ? 'In progress' : 'Greybox', hall: () => import('./halls/hours.js') };
}
const hours = { 'fresh-snow': 'dawn', 'keep-it-dark': 'storm', 'burial-ground': 'storm', pilgrimage: 'dawn', 'high-water': 'night', citadel: 'night', warrant: 'noon', 'three-signs': 'night', 'behind-the-veil': 'cave' }; // when it is, in The Winter Basilica
for (const [realm, levels] of Object.entries(registers)) {
  for (const { slug, plan } of levels) {
    stages[realm + '/' + slug] = { plan, pal: { ivory: 'regalia', foundry: 'smelter', winter: hours[slug] ? 'frostbound-' + hours[slug] : 'frostbound' }[realm] ?? realm, grey: true, state: ['archive', 'ivory', 'foundry', 'winter'].includes(realm) ? 'In progress' : 'Greybox', hall: halls[realm] };
  }
}
const key = (realm, slug) => realm + '/' + slug, loaded = new Map();
// Grey levels are for whoever makes the game. On the public site a visitor finds the realm's usual scenery there instead.
const published = () => /(^|\.)github\.io$/.test(globalThis.location?.hostname ?? '');
export function plannedStage(realm, slug, open = !published()) {
  const stage = Object.hasOwn(stages, key(realm, slug)) ? stages[key(realm, slug)] : undefined;
  return stage?.grey && !open ? undefined : stage;
}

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
