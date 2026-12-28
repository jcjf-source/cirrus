// All values in seconds. Hit pause and the two slow-motion effects run
// against the frame clock, even while the world itself is slowed.
import { DODGE_TIME } from './skill_rules.js';

// Absolution shares the R binding with the two airborne moves.
export const leaping = p => p.act?.id === 'leap' && !p.act.bell;

// Black Chain picks its targets at release, then takes a moment to land.
export const CHAIN_CAST = 0.5, CHAIN_RELEASE = 0.42, CHAIN_TRAVEL = 0.13;

const EASE_OUT = 0.16;
export function combatTime(g, frame) {
  let world = 0, player = 0;
  // Split only at timer boundaries. In particular, an 8 ms hit must not
  // steal all 33 ms of a frame. The final focus ramp is linear.
  while (frame > 0) {
    let dt = frame;
    if (g.freeze > 0) dt = Math.min(dt, g.freeze);
    if (g.bullet > 0) dt = Math.min(dt, g.bullet);
    if (g.focus > 0) dt = Math.min(dt, g.focus > EASE_OUT ? g.focus - EASE_OUT : g.focus);
    let step = dt * g.slow;
    if (g.freeze > 0) { g.freeze -= dt; step *= 0.04; }
    if (g.bullet > 0) { g.bullet -= dt; step *= 0.28; }
    // A perfect dodge slows the world more than the player.
    const focus = g.focus > 0 ? Math.min(1, (g.focus - dt / 2) / EASE_OUT) : 0;
    if (g.focus > 0) g.focus -= dt;
    world += step * (1 - 0.8 * focus);
    player += step * (1 - 0.28 * focus);
    frame -= dt;
  }
  return { world, player };
}

// Resolve a charge on its due frame, including an exact multiple of dt.
// In a two-charge pool the rest of that frame starts the next charge.
const EPSILON = 1e-9;
export function recoverLeap(p, dt, leapTime) {
  if (p.leaps < 2) {
    p.leapT = (p.leapT || 0) + dt;
    if (p.leapT >= leapTime - EPSILON) {
      p.leaps++;
      p.leapT = p.leaps < 2 ? Math.max(0, p.leapT - leapTime) : 0;
    }
  }
}

export function recoverSkills(p, dt, leapTime, rolls, rate) {
  for (const k in p.cds) {
    if (p.cds[k] <= 0) continue;
    p.cds[k] -= dt;
    if (p.cds[k] < EPSILON) p.cds[k] = 0;
  }
  recoverLeap(p, dt, leapTime);
  if (p.dodges < rolls) {
    p.dodgeT = (p.dodgeT || 0) + dt * rate;
    if (p.dodgeT >= DODGE_TIME - EPSILON) {
      p.dodges++;
      p.dodgeT = p.dodges < rolls ? Math.max(0, p.dodgeT - DODGE_TIME) : 0;
    }
  }
}

// Integrate the roll's linear slowdown over only the part of the frame
// spent rolling. Sampling the end speed makes rolls on slower screens finish short.
export function dodgeTravel(a, dt) {
  const from = Math.max(0, a.t - dt), to = Math.min(a.t, a.dur);
  const mid = (from + to) / (2 * a.dur);
  return 13.5 * (1 - 0.55 * mid) * Math.max(0, to - from);
}

export const DRINK_TIME = 0.7;
// Split a single healing budget at the moment of the drink. Swapping
// stars during the sip cannot restore the part that already arrived.
export function startDrink(p, scale, bottled) {
  p.drink = DRINK_TIME;
  const upfront = bottled ? scale / 2 : 0;
  p.drinkScale = scale - upfront;
  return upfront;
}
export function drinkPortion(p, dt) {
  const sip = Math.min(p.drink, dt);
  p.drink -= sip;
  if (p.drink < EPSILON) p.drink = 0;
  return sip / DRINK_TIME;
}

// A tap buys a brief spin. A longer hold ends on release. Only the
// part of the last frame still spinning costs Umbra or can hit anything.
export const WHIRL_TAP = 0.3;
export function whirlTime(a, dt, held) {
  return held ? dt : Math.min(dt, Math.max(0, WHIRL_TAP - (a.t - dt)));
}

// Keep the fractional frame between strikes. Resetting the timer to the
// full interval every time costs Whirlwind several hits on slower displays.
export function whirlStrike(a, dt, interval) {
  a.tick -= dt;
  if (a.tick > EPSILON) return false;
  a.tick += interval;
  return true;
}

// A four-second bleed starts immediately. Crossing zero must not
// create a ninth half-second tick on the expiry frame.
export function bleedTick(e, dt) {
  const before = Math.floor(e.bleed * 2);
  e.bleed = Math.max(0, e.bleed - dt);
  return Math.floor(e.bleed * 2) < before;
}

// A task for fixed-length spells. Spending a fixed number of pulses
// avoids racing a duration against a timer that drifts by a frame.
export function pulses(count, interval, hit, first = interval) {
  let left = first;
  return dt => {
    left -= dt;
    if (left > EPSILON) return true;
    hit();
    left += interval;
    return --count > 0;
  };
}

export const FULL_CHARGE = 0.3;
export const GLEAM = FULL_CHARGE - 0.05;
export const AUTO_SLAM = FULL_CHARGE + 0.22;

// The rush of air peaks about 0.1 s into each take. Start it on the
// downswing, after the early cancel window and any overhead hold.
export function swordPass(a) {
  if (a.swung || a.fired) return -1;
  const attack = a.id === 'attack';
  if (!attack && a.id !== 'execute' && a.id !== 'fissure') return -1;
  const left = a.at * a.dur - a.t;
  if (left > 0.11 || (attack && a.t < 0.2 * a.dur)) return -1;
  // A long frame can cross both the charge point and contact in one step.
  if (attack && a.n === 2 && !a.up && left > EPSILON) return -1;
  a.swung = true;
  return attack ? a.n : 2;
}

// The manual release is sampled before forcing the swing, so releasing
// on the last visible frame of the gleam is still a perfect third blow.
export function releaseBlow(a, held) {
  if (held && a.hold <= AUTO_SLAM) return false;
  a.up = true;
  a.pw = Math.min(1, Math.max(0, (a.hold - 0.06) / (FULL_CHARGE - 0.06)));
  a.gleam = !held && a.hold >= GLEAM;
  a.hold = 0;
  return true;
}
