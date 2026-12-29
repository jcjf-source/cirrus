// Shared by damage resolution, the Skills book and gear comparisons. All
// per-target, timed and random multipliers stay in the combat loop.
import { SKILLS } from './data.js';
import { ARENA_TECHNIQUES, arenaPreview } from './arena_paths.js';
import { BELL_PREVIEWS, BELL_TECHNIQUES } from './bell_paths.js';
import { HUNT, bowSlot } from './hunting_skills.js';
import { PENITENT, bellSlot, PULSE_COUNT, TITHE } from './penitent_skills.js';

export const actionSlot = (g, id) => g.quiver ? bowSlot(id) : g.bell ? BELL_TECHNIQUES[id]?.slot || bellSlot(id) : ARENA_TECHNIQUES[id]?.slot || id;

export const FORK_SCALE = 0.65;
export const DODGE_TIME = 1.1;
export const BLOOD_COST = 0.002;
export const passiveFactor = (s, skill) => (s.naked ? 1.4 : 1) * (s.blood && skill ? 1.4 : 1) *
  (s.toll && skill ? (skill === 'night' ? 1.35 : 0.9) : 1);
export const swingFactor = (s, src) => 1 + s.inc + (src ? s['s_' + src] || 0 : 0);
export const whirlInterval = (s, roar) => 0.23 / (1 + s.aspd) / (roar ? 1.2 : 1);
export const roarTime = s => 8 * (1 + s.roard) * (s.goldenHour ? .75 : 1);
export const roarGain = s => (40 + (s.roargain || 0)) * (s.warChoir ? .5 : 1);
export const recallScale = (loneArrow, count) => loneArrow ? (count === 1 ? 2 : .75) : 1;
export const flaskFactor = s => (1 + s.flaskp) * (s.bottled ? 0.8 : 1);
export const nightPower = mod => mod === 'rain' ? 2.7 : mod === 'hole' ? 9.5 : SKILLS.night.mult;
export const dodgeRate = (s, breath) => (1 + (s.dodger || 0)) / (s.immovable ? 1.5 : 1) /
  (s.thread ? 1.25 : 1) * (breath ? 2 / 3 : 1);

export function skillCost(s, id) {
  let c = SKILLS[id].cost;
  if (id === 'whirl' && s.stormeye) c *= 0.6;
  if (id === 'chain' && s.myth.catcher) c *= 3;
  if (id === 'night' && s.sets.vigil >= 2) c *= 0.5;
  // Flat price changes follow the equipment multiplier. A cheaper Nightfall
  // saves the same 10 Umbra with or without the Vigil set.
  if (id === 'chain' && s.sever) c += 10;
  if (id === 'whirl' && s.splitSky) c += 8;
  return Math.max(0, c - (s['less_' + id] || 0));
}
export function skillCooldown(s, id) {
  if (id === 'chain' && s.myth.catcher) return 0;
  const delay = id === 'night' && (s.judgement || s.kingsToll) ? 1.25 : id === 'leap' && s.lastFlight ? 1.3 : 1;
  return SKILLS[id].cd * (1 - s.cdr) * (1 - (s['cd_' + id] || 0)) * delay;
}

export function skillPreview(s, id, mod) {
  if (SKILLS === PENITENT) {
    const k = SKILLS[id], tithe = id === 'roar', rawCost = skillCost(s, id);
    const art = BELL_PREVIEWS[mod];
    const scale = (art?.mult ?? k.mult) * (mod === 'twins' ? .7 : mod === 'pilgrim' ? 2 : 1) * swingFactor(s, id) * passiveFactor(s, id);
    return {
      hit: ((s.min + s.max) / 2) * scale, low: s.min * scale, high: s.max * scale,
      unit: art?.unit ?? ({ fissure: 'per soul', whirl: 'per shade', leap: 'peal damage', chain: 'curse hit', night: 'per pulse' })[id],
      repeat: art?.repeat ?? (id === 'night' ? PULSE_COUNT(mod) : mod === 'twins' ? 2 : 1), interval: 0,
      duration: tithe ? roarTime(s) : 0, restores: tithe ? roarGain(s) : 0, charges: 1,
      cd: skillCooldown(s, id), life: tithe || (!!s.blood && !!rawCost), souls: k.souls,
      cost: tithe ? TITHE * 100 : s.blood ? rawCost * BLOOD_COST * 100 : rawCost,
    };
  }
  if (SKILLS === HUNT) {
    const volley = id === 'whirl', crown = id === 'night', recall = id === 'fissure';
    const lone = recall && s.loneArrow;
    const mult = SKILLS[id].mult * (volley && mod === 'flock' ? .75 : 1) * (id === 'chain' && s.turnstile ? 2 : 1);
    const base = mult * swingFactor(s, id) * passiveFactor(s, id);
    const scale = base * recallScale(lone, 1);
    const rawCost = skillCost(s, id);
    return {
      hit: ((s.min + s.max) / 2) * scale, low: s.min * scale, high: s.max * scale,
      many: lone ? ((s.min + s.max) / 2) * base * recallScale(lone, 2) : 0,
      unit: lone ? 'single return' : recall ? 'per return' : crown ? 'landing hit' : id === 'chain' ? 'wire hit' :
        mod === 'grapnel' ? 'per foe' : mod === 'lostfalcon' ? 'per pass' : 'per arrow',
      repeat: volley ? mod === 'flock' ? 5 : 3 : 1, interval: 0, duration: 0,
      focus: id === 'roar' ? roarTime(s) : 0, restores: id === 'roar' ? roarGain(s) : 0,
      charges: id === 'leap' && mod === 'twice' ? 2 : 1,
      cd: skillCooldown(s, id), life: !!s.blood && !!rawCost,
      cost: s.blood ? rawCost * BLOOD_COST * 100 : rawCost,
    };
  }
  const fork = id === 'fissure' && mod === 'fork', rain = id === 'night' && mod === 'rain';
  const art = arenaPreview(mod);
  const mult = (art?.mult ?? (id === 'night' ? nightPower(mod) : SKILLS[id].mult * (fork ? FORK_SCALE : 1))) *
    (id === 'chain' && s.lastHook ? 3 : 1);
  const scale = mult * swingFactor(s, id) * passiveFactor(s, id);
  const rawCost = skillCost(s, id);
  return {
    hit: ((s.min + s.max) / 2) * scale, low: s.min * scale, high: s.max * scale,
    unit: art?.unit ?? (fork ? 'per line' : rain ? 'per sword' : id === 'whirl' ? 'per hit' : 'base hit'),
    repeat: art?.repeat ?? (rain ? 7 : fork ? 3 : 1),
    interval: id === 'whirl' ? whirlInterval(s, false) : 0,
    duration: id === 'roar' ? roarTime(s) : 0, restores: id === 'roar' ? roarGain(s) : 0,
    charges: id === 'leap' && mod === 'twice' ? 2 : 1,
    cd: skillCooldown(s, id), life: !!s.blood && !!rawCost,
    cost: s.blood ? rawCost * (BLOOD_COST * 100) : rawCost,
  };
}
