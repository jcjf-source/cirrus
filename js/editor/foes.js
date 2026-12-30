// Every enemy a plan can use, by realm. Those of realms 5 to 12 are designed in ENEMIES.md but
// not made yet: their ids and numbers here are stand-ins, there to test the space.
import { FOES, HORDE } from '../data.js';
import { LAMP_FOES } from '../lamplit.js';
import { ORCHARD_FOES } from '../orchard.js';
import { REALMS } from '../realms.js';
import { SHELF_FOES } from '../shelf.js';
import { STAIR_FOES } from '../stairway.js';

const plan = (name, hp, dmg, spd, r) => ({ name, hp, dmg, spd, r, planned: true });
const locals = {
  shelf: SHELF_FOES,
  orchards: ORCHARD_FOES,
  lamps: LAMP_FOES,
  stair: STAIR_FOES,
  sea: {
    drownedknight: plan('Drowned Knight', 150, 32, 2.9, 0.72),
    anchorcarrier: plan('Anchor Carrier', 190, 34, 2.2, 0.95),
    pearlwidow: plan('Pearl Widow', 95, 24, 2.4, 0.66),
    keelcrab: plan('Keel Crab', 140, 28, 3.6, 0.95),
  },
  hours: {
    secondhand: plan('Second Hand', 78, 26, 4, 0.52),
    clockworkconfessor: plan('Clockwork Confessor', 110, 18, 2.5, 0.62),
    hourglasswraith: plan('Hourglass Wraith', 84, 27, 3.8, 0.55),
    timeleech: plan('Time Leech', 90, 16, 2.8, 0.6),
  },
  ivory: {
    ivorypaviser: plan('Ivory Paviser', 175, 28, 2.3, 0.8),
    crownlancer: plan('Crown Lancer', 120, 34, 2.8, 0.66),
    mirrorsquire: plan('Mirror Squire', 98, 26, 3.3, 0.58),
    oathsurgeon: plan('Oath Surgeon', 92, 16, 2.8, 0.58),
  },
  foundry: {
    winglesssmith: plan('Wingless Smith', 150, 29, 2.5, 0.8),
    furnacegolem: plan('Furnace Golem', 240, 38, 1.9, 1.15),
    moltenseraph: plan('Molten Seraph', 125, 30, 3.6, 0.7),
    rivetsaint: plan('Rivet Saint', 105, 25, 2.6, 0.62),
  },
  archive: {
    inkhound: plan('Ink Hound', 72, 25, 4.4, 0.58),
    marginscribe: plan('Margin Scribe', 96, 24, 2.7, 0.58),
    namecollector: plan('Name Collector', 100, 20, 2.8, 0.6),
    palimpsest: plan('Palimpsest', 130, 27, 3, 0.68),
  },
  winter: {
    cathedralwolf: plan('Cathedral Wolf', 76, 26, 4.5, 0.64),
    frostboundnun: plan('Frostbound Nun', 98, 18, 2.5, 0.58),
    icepenitent: plan('Ice Penitent', 185, 36, 2.2, 0.9),
    thawbearer: plan('Thaw Bearer', 104, 20, 2.7, 0.6),
  },
  garden: {
    sunblindmoth: plan('Sunblind Moth', 40, 16, 4.4, 0.46),
    prismlily: plan('Prism Lily', 110, 26, 1.8, 0.7),
    shadegrazer: plan('Shade Grazer', 165, 28, 2.6, 0.95),
    sundialmantis: plan('Sundial Mantis', 135, 35, 3.5, 0.8),
  },
  unsetting: {
    dawnherald: plan('Dawn Herald', 112, 28, 2.6, 0.62),
    horizoncutter: plan('Horizon Cutter', 145, 34, 3.4, 0.68),
    suneater: plan('Sun Eater', 170, 30, 2.7, 0.9),
    vesperferryman: plan('Vesper Ferryman', 160, 24, 2.4, 0.95),
  },
};
const taken = new Set([...Object.values(locals).flatMap(Object.keys), 'boss']);
const everywhere = Object.fromEntries(Object.entries(FOES).filter(([id]) => !taken.has(id)));

export const foes = Object.assign({}, ...Object.values(locals), everywhere, HORDE);
export const foeTypes = Object.fromEntries(Object.entries(foes).map(([id, f]) => [id, f.name]));
const realms = REALMS.map(r => ({ id: r.id, name: r.name, foes: Object.keys(locals[r.id]) }));
const shared = [
  { id: 'any', name: 'Any realm', foes: Object.keys(everywhere) },
  { id: 'tide', name: 'The Tide, in crowds', foes: Object.keys(HORDE) },
];
// The enemies of the plan's own realm come first, then the ones who may turn up anywhere, then the other realms
export const foeGroups = realm => [...realms.filter(r => r.id === realm), ...shared, ...realms.filter(r => r.id !== realm)];
export const firstFoe = realm => realms.find(r => r.id === realm)?.foes[0] ?? 'porter';

const order = new Map(REALMS.map((r, i) => [r.id, i]));
const owner = new Map(realms.flatMap(r => r.foes.map(id => [id, r])));
export const realmOf = site => site?.split('.')[0];
export function laterFoe(enemy, site) {
  const here = order.get(realmOf(site)),
    home = owner.get(enemy);
  if (here == null || !home || order.get(home.id) <= here) return null;
  return { enemy: foes[enemy].name, home: home.name, here: REALMS[here].name };
}
