// Practice only. Every scenario uses a legal star path, skills and ordinary
// three-line rares. It changes no world drops, account unlocks or combat rolls.
import { SLOTS, SETS, SKILLS, referenceRare, starNear } from './data.js';
import { SIGNATURES } from './spoils.js';

export const TRIAL_BUILDS = {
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

export const BASELINE = {
  name: 'Rares only', signature: [], lines: 'life armour inc dmg', stars: '', mods: {},
  tip: 'Compare fights with ordinary rares, no stars, no skill modifiers and no fragment. Spend points by hand to test one change.',
};
export const trialOf = kit => kit === 'plain' ? BASELINE : Object.hasOwn(TRIAL_BUILDS, kit) ? TRIAL_BUILDS[kit] : null;

const basics = 'life armour inc dmg aspd gain cdr ms'.split(' ');
export function trialGear(id, il) {
  const t = trialOf(id), set = SETS.find(s => s.id === t.set);
  const lines = [...t.lines.split(' '), ...basics];
  const gear = {};
  for (const slot of Object.keys(SLOTS)) {
    const key = t.signature.find(q => SIGNATURES[q].slot === slot);
    const piece = set?.pieces.find(q => q.slot === slot);
    const item = referenceRare(il, slot, SIGNATURES[key] || piece, lines);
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
  while (pts > 0) {
    const k = path.find(k => !talents[k] && starNear(k).some(prev => talents[prev]));
    if (!k) break;
    talents[k] = 1;
    pts--;
  }
  const unlocked = key => SKILLS[key].lvl <= level;
  const mods = Object.fromEntries(Object.entries(trial?.mods || hero.mods).filter(([key]) => unlocked(key)));
  const socket = trial === BASELINE ? null : trial ? { id: trial.fragment, skill: trial.socket, eclipse: !!eclipse } : hero.socket;
  return { pts, talents, mods, socket: socket && unlocked(socket.skill) ? { ...socket } : null };
}
