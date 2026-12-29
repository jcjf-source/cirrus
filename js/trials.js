// Practice uses legal star paths, skills and midpoint affixes. It changes
// no world drops, account unlocks or combat rolls.
import { SLOTS, SETS, SKILLS, MYTHICS, TEMPER_MAX, TALENTS, referenceRare, referenceMythic, starNear, LEVEL_CAP } from './data.js';
import { SIGNATURES } from './spoils.js';
import { suggestedRoute } from './star_guides.js';
import { pathSetsFor } from './set_catalogue.js';
import { PATHS, savedPath } from './paths.js';

export let TRIAL_BUILDS = {
  finish: {
    name: 'Perfect finishers', skill: 'roar', signature: ['aurelienne', 'guest', 'parasol', 'pascal'],
    lines: 'afterd echo aspd bossd', stars: 't1 t2 t4 t7 pK c1 c3 c5 c6 cK d1 d2',
    mods: { leap: 'hunt', roar: 'encore', fissure: 'after', night: 'hole' },
    fragment: 'verse', socket: 'leap',
    tip: 'Dodge into position. Time your third swing to echo the blow and shorten Nightfall and Crowd’s Roar.',
  },
  quake: {
    name: 'Leap and split', skill: 'leap', set: 'condemned', signature: ['pippin'],
    lines: 's_leap s_fissure area cdr', stars: 'c1 c3 c5 c6 cK e1 e2 d1 d2 c2 c4 c7',
    mods: { leap: 'twice', fissure: 'fork', chain: 'round', roar: 'blood' },
    fragment: 'verse', socket: 'fissure',
    tip: 'Leap into a group to send out four Earthsplitters. Cast Earthsplitter yourself to echo three more lines.',
  },
  spin: {
    name: 'Whirlwind', skill: 'whirl', set: 'storm', signature: ['doves', 'widow', 'banquet'],
    lines: 's_whirl loh gain area', stars: 't1 t3 t5 tK c1 c3 c5 w1 e1 e2 t2 t4',
    mods: { whirl: 'grind', chain: 'round', roar: 'dread', leap: 'crater' },
    fragment: 'ash', socket: 'whirl',
    tip: 'Pull three foes close with Black Chain. Trigger Crowd’s Roar and spin while Silken Vow is active.',
  },
  bleed: {
    name: 'Bleeding chains', skill: 'chain', set: 'butcher', signature: ['gleaner', 'stag'],
    lines: 's_chain bleedc crit critd', stars: 'b1 b2 b3 b6 bK e1 e2 w1 c1 c3 c5 c6',
    mods: { chain: 'leash', roar: 'blood', leap: 'crater', whirl: 'pull' },
    fragment: 'splinter', socket: 'whirl',
    tip: 'Bleed the group with Crowd’s Roar, link them with Black Chain and land a heavy swing. Blood Price spends life on skills.',
  },
  night: {
    name: 'Nightfall', skill: 'night', set: 'vigil', signature: ['aurelienne'],
    lines: 's_night crit cdr critd', stars: 'e1 e3 e5 e2 e4 t1 t2 t4 e6 eK w1 w2',
    mods: { night: 'stand', chain: 'round', whirl: 'blades', roar: 'dread' },
    fragment: 'ash', socket: 'chain',
    tip: 'Gather enemies beneath Nightfall with Black Chain. Critical hits and perfect finishers bring the next sword down sooner.',
  },
};

// Each path starts with its signature keystone and grows one point at a
// time. A low-level preview therefore has the same core as the full outfit.
export let MYTHIC_BUILDS = {
  sever: {
    key: 'bK2', skill: 'chain',
    powers: 'daybreak soloist martyr applause blink hourglass plague',
    lines: 's_chain bleedc aspd bossd echo loh',
    stars: 'b1 b2 b3 b6 bK2 b9 b11 b5 bK b10 ' +
      'e1 e2 e4 e7 e8 e6 c1 c3 c8 c6 c5 cK c11 c9 t1 t2 t4 t7 pK t11 ' +
      'w1 w7 w2 w3 w6 w9 d1 d3 d5 d9',
    mods: { chain: 'barbed', roar: 'encore', leap: 'hunt', fissure: 'after', whirl: 'pull', night: 'hole' },
    fragment: 'ash', socket: 'chain',
    tip: 'Open with sword swings to start a bleed. Spend it with Black Chain, then use Crowd’s Roar to reset the chain and spend the fresh bleed from Barbed Hooks.',
  },
  toll: {
    key: 'eK2', skill: 'night',
    powers: 'verdict crown husk catcher tread hourglass wager',
    lines: 's_night crit critd cdr gain roard',
    stars: 'e1 e3 e5 eK2 e9 e11 e8 e6 e2 e4 ' +
      'e7 eK e10 b6 bK b3 b2 b1 b9 b5 c9 cK c5 c3 c1 c6 c11 c8 t1 t2 ' +
      't4 t6 t11 w1 w7 w6 w9 d1 d3 d5',
    mods: { night: 'stand', chain: 'round', roar: 'blood', leap: 'crater', fissure: 'fork', whirl: 'blades' },
    fragment: 'verse', socket: 'fissure',
    tip: 'Drop Nightfall first. Cast Earthsplitter or Black Chain to bring it back sooner. Watch your life after you learn Blood Price.',
  },
  thunder: {
    key: 'wK2', skill: 'roar',
    powers: 'daybreak soloist still applause wing debt oath',
    lines: 'roard s_fissure s_leap inc area full bossd',
    stars: 'w1 w2 w3 w6 wK2 w11 wK w8 w9 w7 ' +
      'w4 w5 c1 c3 c5 c6 c8 cK c9 c11 c2 c4 c7 hK c10 t1 t2 t4 t7 pK ' +
      't11 e1 e2 e4 e7 d1 d3 d5 d9 d11',
    mods: { roar: 'dread', fissure: 'fork', leap: 'twice', night: 'rain', chain: 'leash', whirl: 'grind' },
    fragment: 'verse', socket: 'leap',
    tip: 'Use Crowd’s Roar to fill Umbra. Stand still for the damage bonus and drink just before a heavy attack. The Broken Oath doubles damage and cancels flask healing.',
  },
  thread: {
    key: 'dK2', skill: 'leap',
    powers: 'verdict crown martyr applause blink moon wager',
    lines: 'afterd critd s_leap aspd echo crit ms',
    stars: 'd1 d2 d4 dK2 d10 d6 d8 d7 t1 t2 ' +
      't4 t7 pK t11 t8 t6 t10 t3 t5 d3 d5 d9 dK c1 c3 c8 c6 c5 cK c9 ' +
      'w1 w7 w2 w3 w6 w9 wK e1 e2 e4',
    mods: { leap: 'hunt', roar: 'encore', chain: 'leash', fissure: 'after', night: 'hole', whirl: 'blades' },
    fragment: 'verse', socket: 'leap',
    tip: 'Roll through the hit to get your one dodge back. Counter with a sword swing, then leap and swing again for a guaranteed critical hit.',
  },
};
for (const t of Object.values(MYTHIC_BUILDS)) {
  t.name = TALENTS[t.key].name;
  t.powers = t.powers.split(' ').map(id => MYTHICS.find(m => m.id === id));
}

// A legal route with every keystone one point away. In a paired test the
// control leaves that point unused, even when the hero is above level 21.
const common = 'c1 c3 c5 c6 c11 t1 t3 t5 t6 t11 e1 e2 e4 e3 e5 b6 w6 d1 d2 d4';
const follow = 'b1 w1 e9 c8 t4 d3 b3 d7 e6 c2 c4 c7 t7 w3 b9 d10 e7 t9 w11';
export const SOLO_LEVEL = common.split(' ').length + 1;
export const SOLO_CONTROL = 'solo-none';
const tips = {
  cK: 'Save a heavy swing for the mark at 40% on the boss bar.',
  hK: 'Hold your ground through a shove. Keep your slower dodge for the lethal warnings.',
  tK: 'Use the second dodge to get back in reach. Swing before the guaranteed critical expires.',
  pK: 'Finish your three-swing combo. A perfectly timed release still earns its bonus.',
  eK: 'Watch the life meter before you drink. Stay below the threshold only when you can avoid the next hit.',
  eK2: 'Cast Nightfall first, then spend Umbra on the other skills. Watch the Nightfall timer.',
  bK: 'Watch the life cost before a skill. Sword swings and Duskwater can make room for another cast.',
  bK2: 'Kiss of Ash makes every swing bleed. Hook the target with Black Chain while the wound is fresh.',
  wK: 'Roar before your hardest hits, then dodge through a blow to extend it.',
  wK2: 'Drink after a hit for immediate healing. With seven seconds or less of Roar left, you gain all five extra seconds.',
  dK: 'You have no armour. Try to end the fight before the boss can hit you.',
  dK2: 'Spend a skill, then roll just before impact. Watch both timers.',
};
const soloGear = 'daybreak soloist martyr applause wing hourglass plague'.split(' ').map(id => MYTHICS.find(m => m.id === id));
export let SOLO_BUILDS = Object.fromEntries(['none', ...Object.keys(tips)].map(id => {
  const key = id === 'none' ? null : id;
  return ['solo-' + id, {
    solo: true, key, name: key ? TALENTS[key].name : 'No keystone',
    powers: soloGear, lines: 'aspd bossd loh crit bleedc roard s_night',
    stars: [common, key, follow].filter(Boolean).join(' '),
    mods: { chain: 'barbed', roar: 'encore', leap: 'hunt', fissure: 'after', whirl: 'pull', night: 'hole' },
    fragment: 'verse', socket: 'leap',
    tip: tips[id] || 'One star stays unspent. Try the same fight with a keystone, then compare the two attempts in Combat report.',
  }];
}));

const swordKits = [TRIAL_BUILDS, MYTHIC_BUILDS, SOLO_BUILDS];
const schools = {
  castellan: ['fissure', 's_fissure armour life dmg cdr', 'fissure'],
  bloodletter: ['whirl', 'bleedc s_whirl s_chain dmg gain', 'whirl'],
  revenant: ['leap', 's_leap afterd ms cdr', 'leap'],
  gaoler: ['whirl', 's_fissure s_chain area gain', 'fissure'],
  marksman: ['roar', 'aspd echo critd dmg', 'leap'],
  falconer: ['whirl', 's_whirl s_night cdr gain', 'whirl'],
  cantor: ['whirl', 's_whirl aspd echo dmg gain', 'whirl'],
  martyr: ['roar', 's_fissure bleedc life dmg crit', 'fissure'],
  inquisitor: ['chain', 's_chain s_night area cdr', 'whirl'],
};
function pathTrial(job, id) {
  const path = PATHS[job][id];
  const [skill, lines, socket] = schools[id];
  const stars = suggestedRoute(id).slice(0, LEVEL_CAP).join(' ');
  const fragment = socket === 'whirl' && job !== 'penitent' ? 'ash' : 'verse';
  const gear = { gaoler: { signature: ['pippin'] }, marksman: { signature: ['guest', 'pascal'] },
    falconer: { set: 'vigil', signature: ['aurelienne'] } }[id];
  return { skill, stars, lines, socket, fragment, name: path.name, tip: path.tip, mods: path.kit,
    ...gear, ...(job === 'huntsman' ? { huntPath: id } : { path: id }) };
}
export let PATH_BUILDS = {}, SET_BUILDS = {};
const bowKits = {
  finish: ['Third shot', 'Loose three shots in quick succession. Draw Dead before the third to give it Focus.', { fissure: 'barbs', leap: 'hunt', roar: 'encore', night: 'command' }],
  quake: ['False Home', 'Fire In Flight, then Phantom Step to leave a feather. Recall through the quarry to the feather before it fades.', { leap: 'twice', fissure: 'quarry', whirl: 'pinion', chain: 'bells', roar: 'blood', night: 'coronet' }],
  spin: ['Black Flock', 'Fire five arrows through the front rank, move to one side and Recall. Watch for bolts as you fire.', { whirl: 'flock', chain: 'net', roar: 'dread', leap: 'parting' }],
  bleed: ['Razor Silk', 'Set a wire across the pack. Let them bleed before pulling the arrows back. Blood Price spends life on skills.', { chain: 'cut', roar: 'blood', leap: 'parting', whirl: 'repel' }],
  night: ['The Royal Hunt', 'Surround the enemy, then call your royal arrows home through the pack.', { night: 'ring', chain: 'net', whirl: 'pinion', roar: 'dread' }],
  sever: [null, 'Use your bow to cause bleeding, then cash in the wound with a wire across the pack.'],
  toll: [null, 'Start with The Royal Hunt. Use your skills to bring the next crown of arrows back sooner.'],
  thunder: [null, 'Drink to gain Focus before you call your arrows back.'],
  thread: [null, 'Perfect dodge to recover your roll. Shoot, Phantom Step and shoot again for a critical hit.'],
};
const bellKits = {
  finish: ['Three tolls', 'Time the third swing for a perfect hit. Spend a soul while the Fourth Voice still remembers the blow.', { fissure: 'solace', roar: 'votive', chain: 'accuser', night: 'matins' }],
  quake: ['Funeral pyre', 'Call the dead with Vespers, then light a pyre with Last Rites. Ring Absolution to keep enemies away.', { fissure: 'ashes', leap: 'pilgrim', night: 'requiem', chain: 'recant' }],
  spin: ['The procession', 'Send two shades through the pack. Trade life to ready another pair. Keep an ivory mask for Absolution.', { whirl: 'twins', roar: 'dispense', leap: 'mercy', chain: 'accuser' }],
  bleed: ['Widow’s Train', 'Open wounds with Pallbearer. Curse one foe before the next bell swing to hit the whole pack.', { whirl: 'widows', chain: 'perjury', roar: 'martyrs', leap: 'mercy' }],
  night: ['Great Silence', 'Gather a crowd, hold your ground through Vespers and spend the three masks on Last Rites.', { night: 'silence', fissure: 'knell', whirl: 'bier', leap: 'refuge' }],
  sever: [null, 'Wound the target with Pallbearer, then spend the bleed with False Witness.'],
  toll: [null, 'Ring Vespers first. Spend the souls and Umbra on Pallbearer and Last Rites to bring it back sooner.'],
  thunder: [null, 'Spend a soul before Blood Tithe. Drink to extend Fervour. The Broken Oath cancels flask healing.'],
  thread: [null, 'Roll through an attack and answer with a critical swing. Absolution can restore another dodge.'],
};
const choir = {
  name: 'The Fourth Voice', skill: 'whirl', lines: 's_whirl s_fissure area cdr', stars: 'd1 d2 d4 dK c1 c3 c5 t1 d7 c6 c11 t2',
  mods: { fissure: 'solace', whirl: 'bier', leap: 'mercy', chain: 'accuser', roar: 'dispense', night: 'matins' },
  fragment: 'verse', socket: 'whirl',
  tip: 'Open with Pallbearer, trade life for the third mask with Blood Tithe, then ring Last Rites twice in one cast. Land three bell swings or channel Vespers to refill.',
};
const riteMods = { fissure: 'knell', whirl: 'widows', leap: 'pilgrim', chain: 'perjury', roar: 'dispense', night: 'matins' };
export function dressTrials(job) {
  const bow = job === 'huntsman' || job === true, bell = job === 'penitent';
  [TRIAL_BUILDS, MYTHIC_BUILDS, SOLO_BUILDS] = !bow && !bell ? swordKits : swordKits.map(list =>
    Object.fromEntries(Object.entries(list).map(([id, t]) => {
      const [name, tip, mods] = (bell ? bellKits : bowKits)[id] || [];
      const node = TALENTS[t.key];
      const kit = { ...t, name: name || node?.name || t.name, tip: tip || node?.text || t.tip,
        mods: mods || (bell ? riteMods : { fissure: 'quarry', whirl: 'pinion', leap: 'hunt', chain: 'cut', roar: 'encore', night: 'command' }) };
      if (t.powers) kit.powers = t.powers.map(m => MYTHICS.find(item => item.id === m.id));
      if (bell && kit.socket === 'leap') kit.socket = 'whirl';
      if (bow && id === 'quake' || bell && id === 'finish') kit.stars = 'd1 d2 d4 dK c1 c3 c5 t1 d7 c6 cK t2';
      return [id, kit];
    })));
  if (bell) {
    // Keep the opening sacrifice legible. The Last Soloist would call
    // another shade for free before the player has seen one red mask.
    const powers = 'daybreak crown martyr applause wing hourglass plague'.split(' ').map(id => MYTHICS.find(m => m.id === id));
    TRIAL_BUILDS = { choir: { ...choir, powers }, ...TRIAL_BUILDS };
  }
  const type = bell ? 'penitent' : bow ? 'huntsman' : 'gladiator';
  PATH_BUILDS = Object.fromEntries(Object.keys(PATHS[type]).map(id => [id, pathTrial(type, id)]));
  // A complete suit replaces any boss loan in its slots. Keep identical
  // stars, affix rolls and fragments across each pair for direct comparison.
  SET_BUILDS = Object.fromEntries(pathSetsFor({ job:type }).map(s => [s.id, {
    ...PATH_BUILDS[s.path], signature: [], set:s.id, name:s.name, tip:s.hint,
  }]));
}
dressTrials('gladiator');

export const BASELINE = {
  name: 'Rares only', signature: [], lines: 'life armour inc dmg', stars: '', mods: {},
  tip: 'Compare fights with ordinary rares, no stars, no skill modifiers and no fragment. Spend points by hand to test one change.',
};
export const trialOf = kit => kit === 'plain' ? BASELINE : Object.hasOwn(PATH_BUILDS, kit) ? PATH_BUILDS[kit] :
  Object.hasOwn(SET_BUILDS, kit) ? SET_BUILDS[kit] :
  Object.hasOwn(TRIAL_BUILDS, kit) ? TRIAL_BUILDS[kit] :
  Object.hasOwn(MYTHIC_BUILDS, kit) ? MYTHIC_BUILDS[kit] : Object.hasOwn(SOLO_BUILDS, kit) ? SOLO_BUILDS[kit] : null;
export const trialName = kit => {
  const t = trialOf(kit);
  return t?.solo ? 'Test · ' + t.name : t?.name;
};
export function chooseTrial(state, kit, heroLevel) {
  state.kit = kit;
  if (trialOf(kit)?.solo) state.level = Math.max(SOLO_LEVEL, state.level || heroLevel);
}
export const trialTemper = n => Number.isInteger(n) && n >= 0 && n <= TEMPER_MAX ? n : 0;

const basics = 'life armour inc dmg aspd gain cdr ms'.split(' ');
export function trialGear(id, il, temper = 0) {
  const t = trialOf(id), set = SETS.find(s => s.id === t.set);
  const lines = [...t.lines.split(' '), ...basics];
  const gear = {};
  for (const slot of Object.keys(SLOTS)) {
    const key = t.signature?.find(q => SIGNATURES[q].slot === slot);
    const piece = set?.pieces.find(q => q.slot === slot);
    const myth = t.powers?.find(q => q.slot === slot);
    const item = myth ? referenceMythic(il, myth, lines) : referenceRare(il, slot, SIGNATURES[key] || piece, lines);
    if (item.dmg || item.arm) item.temper = trialTemper(temper);
    if (key) item.signature = key;
    else if (piece) item.set = set.id;
    gear[slot] = item;
  }
  return gear;
}

// When practising at a lower level, keep a connected subset of the current
// chart and remove choices whose skills have not unlocked. No saved build
// is edited, so it can be worn again at the original level.
export function trialChoices(hero, level, trial, eclipse) {
  const path = trial ? trial.stars.split(' ').filter(Boolean) : Object.keys(hero.talents).filter(k => k !== 'root' && hero.talents[k]);
  const talents = { root: 1 };
  let pts = level;
  const reserve = trial?.solo && !trial.key && level >= SOLO_LEVEL ? 1 : 0;
  while (pts > reserve) {
    const k = path.find(k => !talents[k] && starNear(k).some(prev => talents[prev]));
    if (!k) break;
    talents[k] = 1;
    pts--;
  }
  const unlocked = key => SKILLS[key].lvl <= level;
  const mods = Object.fromEntries(Object.entries(trial?.mods || hero.mods).filter(([key]) => unlocked(key)));
  const socket = trial === BASELINE ? null : trial ? { id: trial.fragment, skill: trial.socket, eclipse: !!eclipse } : hero.socket;
  return { pts, talents, mods, ...savedPath(hero, trial || hero), socket: socket && unlocked(socket.skill) ? { ...socket } : null };
}
