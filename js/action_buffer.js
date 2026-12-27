// Count only simulated time. Freeze frames and pauses should never eat a tap.
// The defensive action goes first. One follow-up can be pressed during the
// roll, and sustained sword input cannot replace an explicit skill choice.
import { DODGE_TIME } from './skill_rules.js';

export const ROLL_BUFFER = 0.3, ATTACK_BUFFER = 0.45, SKILL_GRACE = 0.14;

export function clearActions(p) {
  if (!p) return;
  p.buf = null;
  p.bufT = p.rollBuffer = 0;
}

export function queueAction(p, id) {
  if (id === 'dodge') {
    // The player changed their mind. Cancel an older offensive command.
    clearActions(p);
    p.rollBuffer = ROLL_BUFFER;
  } else if (id !== 'attack' || !p.buf || p.buf === 'attack') {
    p.buf = id;
    p.bufT = ATTACK_BUFFER;
  }
}

export function canBufferRoll(p, rate) {
  return p.dodges >= 1 || (p.dodgeT || 0) + ROLL_BUFFER * rate >= DODGE_TIME - 1e-9;
}

// A skill tapped after a queued dodge must last through the roll itself.
// Only renew it when the roll actually starts. A failed dodge still expires.
export function consumeRoll(p) {
  p.rollBuffer = 0;
  if (p.buf) p.bufT = ATTACK_BUFFER;
}

export function ageActions(p, dt) {
  if (p.rollBuffer > 0 && (p.rollBuffer -= dt) <= 1e-9) p.rollBuffer = 0;
  if (p.buf && (p.bufT -= dt) <= 1e-9) p.buf = null;
}

// Allow a tap just before the cooldown dial empties. The normal cast check
// still runs on the first available frame, including sealed and blood costs.
export function coolingSoon(p, id, twice, leapTime) {
  const remaining = id === 'leap' && twice
    ? (p.leaps < 1 ? leapTime - (p.leapT || 0) : 0) : p.cds[id] || 0;
  return remaining > 0 && remaining <= SKILL_GRACE && remaining <= p.bufT;
}
