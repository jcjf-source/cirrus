// Conditional star effects. These use live combat state, never the saved
// talent list. Permanent bonuses and prices stay in items and skill_rules.
import { recoverLeap } from './combat_timing.js';

export const lowLife = (s, p) => p.hp < s.life * 0.6;
export const finishing = e => e.hp < e.max * 0.4;

export function starFactor(s, p, w, e, hit, time) {
  let factor = 1;
  if (s.headsman) factor *= finishing(e) ? 1.8 : 0.92;
  if (s.eclipse && lowLife(s, p)) factor *= 1.4;
  if (s.darling) factor *= p.roar > 0 ? 1.15 : 0.9;
  if (s.payback && w.payback > time && (hit.src === 'fissure' || hit.src === 'leap')) factor *= 1.45;
  if (s.ironFront && hit.src === 'fissure' && p.hp >= s.life * .75) factor *= 1.3;
  if (s.wildWind && hit.src === 'whirl' && time - w.dodged < 3) factor *= 1.3;
  if (s.lastRoad && hit.src === 'leap' && lowLife(s, p)) factor *= 1.65;
  if (s.freshMeat && hit.src === 'chain' && e.bleed > 0) factor *= 1.4;
  if (s.longNight && hit.src === 'night' && finishing(e)) factor *= 1.45;
  if (hit.sw) {
    if (s.curtainCall && p.roar > 0) factor *= 1.2;
    if (s.perfect && hit.sw > 1.5) factor *= 1 + s.perfect;
    if (s.charged && hit.charged) factor *= 1 + s.charged;
    if (s.twist && e.bleed > 0) factor *= 1 + s.twist;
    if (s.lastdrop && p.flasks === 0) factor *= 1 + s.lastdrop;
    if (s.moonlit && w.moonlit > time) factor *= 1.25;
  }
  return factor;
}

// A fresh four-second bleed has eight half-second ticks. The first is
// paid immediately by bleedTick. Never pay spent ticks a second time.
export const bleedPower = s => 0.375 * (1 + (s.bleedm || 0));
export const SEVER_SCALE = 3;
export function severBleed(s, e) {
  if (!s.sever || !(e.bleed > 0)) return 0;
  const ticks = Math.floor(e.bleed * 2);
  e.bleed = 0;
  return SEVER_SCALE * ticks * bleedPower(s);
}

// A continuous channel pays fractions of its listed price every frame.
// Credit those fractions directly, including life paid via Blood Price.
export function payToll(s, p, id, price) {
  if (!s.toll || id === 'night' || !(p.cds.night > 0)) return;
  p.cds.night = Math.max(0, p.cds.night - price / 10);
}

export function restoreDodge(s, p) {
  const max = s.motion ? 2 : 1;
  p.dodges = Math.min(max, p.dodges + 1);
  if (p.dodges === max) p.dodgeT = 0;
}

export function shortenSkills(p, except, doubleLeapTime) {
  let saved = 0;
  for (const k in p.cds) {
    if (k === except || !(p.cds[k] > 0)) continue;
    saved += Math.min(1, p.cds[k]);
    p.cds[k] = Math.max(0, p.cds[k] - 1);
  }
  if (except !== 'leap' && doubleLeapTime && p.leaps < 2) {
    const remaining = (2 - p.leaps) * doubleLeapTime - (p.leapT || 0);
    recoverLeap(p, 1, doubleLeapTime);
    saved += Math.min(1, Math.max(0, remaining));
  }
  return saved;
}

// Don't trade a perfect dodge's guaranteed critical for a conditional
// one that could be lost by changing stars before the swing.
export function sureSwing(p, from = '') {
  if (p.sure && !p.sureFrom && p.sureT > 3) return;
  if (!p.sure || !from || p.sureFrom) p.sureFrom = from;
  p.sure = true;
  p.sureT = 3;
}

export function extendRoar(s, p) {
  if (s.darling && p.roar > 0 && p.roar < 12) p.roar = Math.min(12, p.roar + 1);
}

export function perfectStars(s, p, doubleLeapTime) {
  extendRoar(s, p);
  if (!s.thread) return 0;
  restoreDodge(s, p);
  return shortenSkills(p, null, doubleLeapTime);
}

// A drink grants the basic aura. It is never a cast and cannot fire
// Encore, trigger a mythic, restore another dodge or cost a cooldown.
export function drinkStars(s, p) {
  if (s.toast) p.um = Math.min(100, p.um + s.toast);
  if (!s.bottled || p.roar >= 12) return false;
  if (!(p.roar > 0)) p.roarMod = null;
  p.roar = Math.min(12, Math.max(0, p.roar || 0) + 5);
  return true;
}
