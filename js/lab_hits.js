// These optional controls only affect the Practice hero. Keep each stream
// independent so equipping an echo item can't shift every critical roll,
// and visual effects never spend any of the player's random sequence.
import { rng,rand } from './random.js';

export const LAB_WEAPON={normal:'Roll normally',min:'Minimum',mid:'Midpoint',max:'Maximum'};
export const LAB_CRITS={normal:'Roll normally',earned:'Guaranteed only',all:'All eligible hits'};
const choice=(list,key)=>typeof key==='string' && key!=='normal' && Object.hasOwn(list,key);

// Omit defaults to keep earlier exported Sandbox setups round-trippable.
export function hitRules(raw) {
  const rules={};
  if (raw?.repeat===true) rules.repeat=true;
  if (choice(LAB_WEAPON,raw?.weapon)) rules.weapon=raw.weapon;
  if (choice(LAB_CRITS,raw?.crit)) rules.crit=raw.crit;
  return rules;
}
export const hitRuleKey=rules=>[
  rules.repeat?'.repeat':'',rules.weapon?'.weapon-'+rules.weapon:'',rules.crit?'.crit-'+rules.crit:'',
].join('');
export function hitLabels(rules) {
  return [rules.repeat?'Repeat hit rolls':'',rules.weapon?LAB_WEAPON[rules.weapon]+' weapon damage':'',
    rules.crit?'Critical hits · '+LAB_CRITS[rules.crit]:''].filter(Boolean);
}
export function labHits({target,rules}) {
  if (!rules.repeat && !rules.weapon && !rules.crit) return null;
  const stream=i=>rules.repeat?rng(target.seed+i*1000000):rand;
  const weapon=stream(1), crit=stream(2);
  return {
    weapon: (min,max)=>rules.weapon==='min'?min:rules.weapon==='max'?max:rules.weapon==='mid'?(min+max)/2:weapon(min,max),
    // Guaranteed strikes bypass the chance roll in Combat.hit. Effects
    // that normally cannot crit (including damage over time) stay so.
    critical:chance=>rules.crit==='earned'?false:rules.crit==='all'?chance>0:crit()<chance,
    bleed:stream(3), echo:stream(4), evade:stream(5),
    // Blade angles, falling swords and the Wager mythic change later
    // hits even when the player makes the very same inputs.
    blades:stream(6), rain:stream(7), wager:stream(8),
  };
}
