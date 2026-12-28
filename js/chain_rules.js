// The game and the renderer share these measurements. A hand can take up
// slack by approaching an anchor. Moving away spends it again. Hysteresis
// keeps tiny changes along the edge from rattling the chain every frame.
import { along, bearing, between, crosses, gap, point } from './arrow_paths.js';

const HEAVY = new Set(['boss', 'hart', 'sentinel', 'solarius', 'bellbearer', 'keeper',
  'maw', 'graft', 'porter', 'waxknight', 'stall']);
export const anchored = e => !!(HEAVY.has(e.kind) || e.elite || e.fix || e.enter || e.hanging ||
  e.airborne || e.st === 'charge' || e.r >= 1 || e.size > 1.3);
export const targetable = e => !e.dead && !e.immune && !e.enter && !(e.born > .2) && !e.gone;
export const CHAIN_CUT = .65, SWEEP_DAMAGE = 1.45, SLAM = 1.2, HOOK = 1.4, CRUSH = 3;
export const SWEEP_TIME = .52, CAGE_TIME = .75, LIFT_TIME = .74;
export const SWEEP_RADIUS = 4.6, GRAPPLE_RANGE = 10;
export const clamp01 = x => Math.max(0, Math.min(1, x));
export const smooth = t => t * t * (3 - 2 * t);

export function tether(pin, home) {
  pin.origin = home;
  pin.rest = gap(pin, home);
  pin.taut = false;
  pin.tension = 0;
  pin.cut ??= new WeakSet();
}

export function tighten(pin, home) {
  if (pin.origin !== home) tether(pin, home); // False Home was placed or expired.
  const length = gap(pin, home);
  pin.rest = Math.min(length, pin.rest);
  pin.tension = clamp01((length - pin.rest) / .42);
  pin.taut = pin.taut ? pin.tension > .47 : pin.tension >= 1;
  return pin.taut;
}

// Test the whole sweep, including an enemy crossing the wire between
// ticks. Subdivide only for unusually fast movement or dropped frames.
// An entrance or a teleport across a room must not cut the whole pack.
export function swept(pin, hand0, hand, old, e, width) {
  // Most of the Tide is well beyond this chain. Bound the entire swept
  // region using both end positions, including the enemy's previous one.
  if (Math.min(old.x,e.x) > Math.max(pin.x,hand0.x,hand.x) + width ||
      Math.max(old.x,e.x) < Math.min(pin.x,hand0.x,hand.x) - width ||
      Math.min(old.z,e.z) > Math.max(pin.z,hand0.z,hand.z) + width ||
      Math.max(old.z,e.z) < Math.min(pin.z,hand0.z,hand.z) - width) return false;
  if (crosses(pin, hand, e, width)) return true;
  if (hand0 === hand && old === e) return false;
  const motion = gap(hand0, hand) + gap(old, e);
  if (motion > 12 || motion < .001) return false;
  const steps = Math.ceil(motion / Math.max(.18, width * .66));
  for (let i = 0; i < steps; i++) {
    if (crosses(pin, between(hand0, hand, i / steps), between(old, e, i / steps), width)) return true;
  }
  return false;
}

const side = (a, b, p) => (b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x);
export function insideNet(home, left, right, e) {
  const a = side(home, left, e), b = side(left, right, e), c = side(right, home, e);
  return Math.abs(side(home, left, right)) > .05 && ((a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0));
}

export function grapplePin(pins, g) {
  const { p, in: input, time } = g;
  const aim = !input.touch && input.ground;
  const yaw = Math.hypot(input.mx, input.my) > .2 ? Math.atan2(input.mx, input.my) : g.hero.face;
  let best = Infinity, chosen = null;
  for (const pin of pins) {
    if (pin.ready > time || pin.locked || pin.type === 'ghost') continue;
    const d = gap(p, pin);
    if (d < 1 || d > 28) continue;
    const score = aim ? gap(aim, pin) : 8 * (1 - Math.cos(bearing(p, pin) - yaw)) + Math.abs(d - GRAPPLE_RANGE) * .22;
    if (score < best) { best = score; chosen = pin; }
  }
  return chosen;
}

// Pull in short, supported steps. A single long snap to the final position
// could put an enemy or the Huntsman on the far side of a hole or a wall.
export function haul(world, body, target, distance, radius) {
  const n = Math.ceil(distance / .22);
  for (let i = 0; i < n; i++) {
    const before = point(body), d = gap(body, target);
    if (d < .001) break;
    const next = between(body, target, Math.min(1, distance / (n * d)));
    world.clampPos(next, radius);
    if (gap(before, next) > .34 || gap(next, target) >= d - .0001) break;
    Object.assign(body, next);
  }
}

export function orbit(home, yaw, radius, t) {
  return along(home, yaw + Math.PI * 2 * t, radius);
}
