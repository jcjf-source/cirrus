// A Carry win and a deathless Relight compete for the same ordinary rare.
// Boss ids, bases and slots are part of the save contract. Keep existing entries stable.
import { bowText } from './hunting_skills.js';
import { bellText } from './penitent_skills.js';

const signature = (slot, base, name, text, weight, myth) => ({ slot, base, name, text, weight, myth });
export let SIGNATURES = {
  pascal: signature('boots', 2, 'The Last Landing',
    'For 3s after Eclipse Leap lands, Earthsplitter deals 35% more damage.', 0.1, 'daybreak'),
  doves: signature('helm', 2, 'The Ninth Feather',
    'Whirlwind deals 30% more damage with at least three enemies within 6 metres.', 0.12, 'grasp'),
  parasol: signature('amulet', 1, 'Lace of Noon',
    'Take 25% less damage for 1.5s after a dodge.', 0.1, 'wing'),
  guest: signature('gloves', 2, 'Borrowed Hands',
    'Your third sword swing repeats 45% of its damage after 0.6s.', 0.15, 'applause'),
  aurelienne: signature('sword', 3, 'The Broken Hour',
    'A perfect finisher takes 2s off the cooldowns of Nightfall and Crowd’s Roar.', 0.14, 'horizon'),
  widow: signature('gloves', 3, 'Silken Vow',
    'Catching an enemy with Black Chain gives Whirlwind 40% more damage for 3s.', 0.12, 'catcher'),
  pippin: signature('ring', 1, 'Heartseed',
    'Land Eclipse Leap below half life to recover 10% of maximum life. Once every 8s.', 0.09, 'husk'),
  gleaner: signature('sword', 2, 'Last Sheaf',
    'Your third sword swing deals 45% more damage to bleeding enemies.', 0.14, 'plague'),
  banquet: signature('chest', 3, 'An Empty Place',
    'During Crowd’s Roar, a kill restores 6 Umbra and 2% of maximum life. Once a second.', 0.09, 'hunger'),
  stag: signature('helm', 0, 'The Gilded Bough',
    'Crowd’s Roar makes enemies within 8 metres bleed for 4s. Gain 5 Umbra per enemy, up to 25.', 0.14, 'heart'),
};

export const SIGNATURE_LIMIT = 5;
export function signatureOdds(hero, boss) {
  const misses = hero.misses?.[boss] || 0;
  const left = SIGNATURE_LIMIT - misses;
  return { left, chance: left === 1 ? 1 : 0.2 };
}

// Only called from the single, guarded clear transaction. The voyage boss in a
// prologue or migrated save may differ from the chart destination.
export function winSignature(hero, node, random = Math.random) {
  const boss = node.boss;
  if (hero.sun !== 'carry' || hero.boss !== boss || !Object.hasOwn(SIGNATURES, boss)) return false;
  const { chance } = signatureOdds(hero, boss);
  const wins = hero.misses ??= {};
  if (chance === 1 || random() < chance) {
    delete wins[boss];
    return true;
  }
  wins[boss] = (wins[boss] || 0) + 1;
  return false;
}

export function validSignature(it) {
  const id = it.signature;
  if (typeof id !== 'string' || !Object.hasOwn(SIGNATURES, id)) return false;
  const sig = SIGNATURES[id];
  return it.rarity === 2 && !it.myth && !it.trophy && !it.set && it.slot === sig.slot && it.base === sig.base;
}

// A regional roll prefers the local pool, but always has a chance to draw
// from the full eligible list. Assignment does not alter rarity or item level.
export let REGIONAL = {
  shelf: {
    focus: 'Speed, dodges and Earthsplitter',
    bases: { sword: [0, 1, 3], helm: [1, 2, 3], chest: [1, 4], gloves: [0, 1], boots: [1, 2, 3], amulet: [1, 2], ring: [0, 2, 3] },
    affixes: ['aspd', 'echo', 'ms', 'afterd', 'evade', 's_fissure', 's_leap', 's_whirl', 'cdr', 'crit'],
    mythics: ['daybreak', 'horizon', 'crown', 'soloist', 'still', 'grasp', 'applause', 'wing', 'blink', 'moon', 'debt', 'hourglass'],
  },
  orchards: {
    focus: 'Bleeding, sustain and Black Chain',
    bases: { sword: [2, 4, 5], helm: [0, 4], chest: [0, 2, 3], gloves: [2, 3, 4], boots: [0, 4], amulet: [0, 3, 4], ring: [1, 4] },
    affixes: ['bleedc', 'execute', 'life', 'regen', 'loh', 'flaskp', 's_chain', 'roard', 'thorns', 's_night'],
    mythics: ['verdict', 'hunger', 'gifts', 'husk', 'martyr', 'catcher', 'tread', 'heart', 'plague', 'wager', 'oath'],
  },
};

const original = [SIGNATURES, REGIONAL];
const describe = (text, overrides = {}) => [
  Object.fromEntries(Object.entries(SIGNATURES).map(([id,s]) => [id, { ...s, text: overrides[id] || text(s.text) }])),
  Object.fromEntries(Object.entries(REGIONAL).map(([id,r]) => [id, { ...r, focus: text(r.focus) }])),
];
const archery = describe(bowText);
const rites = describe(bellText, {
  pascal: 'For 3s after Absolution, Last Rites deals 35% more damage.',
  widow: 'Cursing an enemy with False Witness gives Pallbearer 40% more damage for 3s.',
  pippin: 'Cast Absolution below half life to recover another 10% of maximum life. Once every 8s.',
});
export function dressSpoils(job) {
  [SIGNATURES, REGIONAL] = job === 'penitent' ? rites : job === 'huntsman' ? archery : original;
}

export function prefer(eligible, local, random = Math.random) {
  const favoured = local && random() < 0.65 ? eligible.filter((v) => local.includes(v)) : null;
  const pool = favoured?.length ? favoured : eligible;
  return pool[Math.floor(random() * pool.length)];
}

// The first draw is a deliberate hunt. The remaining draws still prioritise
// unseen powers, including ones from the other realm. Never bypass a slot filter.
export function mythicFor(mythics, known, slot, region, boss, random = Math.random) {
  const pool = slot ? mythics.filter((m) => m.slot === slot) : mythics;
  const target = boss && pool.find((m) => m.id === SIGNATURES[boss]?.myth);
  if (target && random() < 0.5) return target;
  const fresh = pool.filter((m) => !known.has(m.id));
  const choices = fresh.length && random() < 0.85 ? fresh : pool;
  const id = prefer(choices.map((m) => m.id), region?.mythics, random);
  return choices.find((m) => m.id === id);
}
