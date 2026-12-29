// The save, rebindable controls and equipment bonuses use the original six
// slot IDs. Only the active book gives those slots a name and a behaviour.
import { BELL_TECHNIQUES } from './bell_paths.js';

export const PENITENT = {
  fissure: {
    action: 'rites', name: 'Last Rites', key: 'Q', lvl: 1, tags: ['Strike', 'Rite', 'Area'],
    cost: 10, cd: 1.2, mult: 1.85, souls: 'All souls',
    text: 'Spend every soul to blast the cursed foe or your target. Damage scales with souls spent. Three souls ring a second time at full strength.',
    mods: [
      { id: 'knell', name: 'Death Knell', text: 'Both blasts strike 40% farther and stagger lesser foes.' },
      { id: 'solace', name: 'Sole Mourner', text: 'The chosen foe takes 50% more damage from each blast.' },
      { id: 'ashes', name: 'Ash Wednesday', text: 'Leave a pyre for 3 seconds. It burns once a second for 45% weapon damage per soul.' },
    ],
  },
  whirl: {
    action: 'pallbearer', name: 'Pallbearer', key: 'E', lvl: 1, tags: ['Strike', 'Rite', 'Summon'],
    cost: 8, cd: 1.8, mult: 3.85, souls: '1 soul',
    text: 'A shade swings once through your target and vanishes. Its blow breaks guards. Spend a red soul first, keeping ivory souls for healing.',
    mods: [
      { id: 'bier', name: 'Iron Bier', text: 'Triple the guard damage of the shade’s swing and stun lesser foes for 1.2 seconds.' },
      { id: 'twins', name: 'Two by Two', text: 'Two shades swing in succession at 70% strength each. The second seeks a new foe if the first dies.' },
      { id: 'widows', name: 'Widow’s Train', text: 'The shade opens a bleeding wound on everyone it strikes. Gain 12 Umbra on its first hit.' },
    ],
  },
  leap: {
    action: 'absolution', name: 'Absolution', key: 'R', lvl: 2, tags: ['Heal', 'Area'],
    cost: 0, cd: 12, mult: 1.3, souls: '1 ivory soul',
    text: 'Spend an ivory soul to heal 20% of maximum life. A silver peal pushes nearby foes away. A red soul cannot heal you.',
    mods: [
      { id: 'mercy', name: 'Last Mercy', text: 'Below half life, restore 35% of maximum life instead.' },
      { id: 'refuge', name: 'Sanctuary', text: 'Become invulnerable for 0.8 seconds when the bell rings.' },
      { id: 'pilgrim', name: 'Pilgrim’s Rest', text: 'The peal hits twice as hard and restores one dodge charge.' },
    ],
  },
  chain: {
    action: 'witness', name: 'False Witness', key: 'F', lvl: 3, tags: ['Strike', 'Curse', 'Bind'],
    cost: 14, cd: 5, mult: 1.25,
    text: 'Curse one target for 8 seconds. Your next bell swing to hit it counts twice towards a soul and repeats the blow on surrounding foes.',
    mods: [
      { id: 'perjury', name: 'Perjury', text: 'The curse makes its target take 35% more damage until the next bell swing or expiry.' },
      { id: 'accuser', name: 'The Accuser', text: 'The first swing to hit the cursed foe counts as three hits towards a soul.' },
      { id: 'recant', name: 'Recantation', text: 'The repeated blow also hits the cursed foe for 150% of the swing’s power.' },
    ],
  },
  roar: {
    action: 'tithe', name: 'Blood Tithe', key: 'C', lvl: 4, tags: ['Sacrifice', 'Buff'],
    cost: 0, cd: 16, mult: 0,
    text: 'Trade 25% of maximum life for a red soul. Only Last Rites and Pallbearer can spend it. Gain Fervour and Umbra.',
    mods: [
      { id: 'martyrs', name: 'Martyr’s Fire', text: 'The sacrifice scorches nearby foes for 260% damage and makes them bleed.' },
      { id: 'votive', name: 'Votive Candle', text: 'While Fervour lasts, your bell swings light a soul every two hits instead of three.' },
      { id: 'dispense', name: 'Dispensation', text: 'Ready Last Rites, Pallbearer and False Witness at once.' },
    ],
  },
  night: {
    action: 'vespers', name: 'Vespers', key: 'X', lvl: 5, tags: ['Strike', 'Channel', 'Area'],
    cost: 40, cd: 23, mult: 2.85,
    text: 'Stand still for three peals. Each pulse that hits at least one foe earns one ivory soul. Dodge to break off early.',
    mods: [
      { id: 'matins', name: 'Matins', text: 'Ring the three peals in half the time.' },
      { id: 'requiem', name: 'Requiem', text: 'Ring a fourth time. Each peal reaches 25% farther.' },
      { id: 'silence', name: 'Great Silence', text: 'Each pulse stuns lesser foes for 0.8 seconds and deals double guard damage.' },
    ],
  },
};

for (const [id, art] of Object.entries(BELL_TECHNIQUES)) PENITENT[art.slot].mods.push({ ...art, id, technique: true });
const slots = Object.fromEntries(Object.entries(PENITENT).map(([slot, skill]) => [skill.action, slot]));
export const bellSlot = id => Object.hasOwn(slots, id) ? slots[id] : id;
export const penitent = hero => hero?.job === 'penitent';
export const SOUL_LIMIT = 3;
export const TITHE = .25;
export const PULSE_COUNT = mod => mod === 'requiem' ? 4 : 3;
export const PULSE_GAP = mod => mod === 'matins' ? .31 : .62;
export const BELL_BASES = ['Wayside Bell', 'Little Matins', 'Briar Censer', 'The Bronze Widow', 'Burial Weight', 'Moon Thurible', 'Bell of the Condemned'];
export const BELL_STARTER = 'Mourning Bell';

const names = {
  'Earthsplitter': 'Last Rites', 'Whirlwind': 'Pallbearer', 'Eclipse Leap': 'Absolution',
  'Black Chain': 'False Witness', 'During Crowd’s Roar': 'During Fervour', 'Crowd’s Roar': 'Blood Tithe',
  'Nightfall': 'Vespers', 'Roar': 'Fervour', 'sword damage': 'bell damage', 'sword swings': 'bell swings',
  'sword swing': 'bell swing', 'Sword swings': 'Bell swings', 'sword criticals': 'bell criticals',
  'The Crowd’s Darling': 'The Unshriven',
};
const terms = new RegExp('\\b(' + Object.keys(names).join('|') + ')\\b', 'g');
export const bellText = text => text?.replace(terms, word => names[word]);
