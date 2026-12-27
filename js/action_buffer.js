// Count only simulated time. Freeze frames and pauses should never eat a tap.
// The defensive action goes first. One follow-up can be pressed during the
// roll, and sustained sword input cannot replace an explicit skill choice.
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

export function ageActions(p, dt) {
  if (p.rollBuffer > 0) p.rollBuffer = Math.max(0, p.rollBuffer - dt);
  if (p.buf && (p.bufT -= dt) <= 0) p.buf = null;
}

// Allow a tap just before the cooldown dial empties. The normal cast check
// still runs on the first available frame, including sealed and blood costs.
export function coolingSoon(p, id, twice, leapTime) {
  const remaining = id === 'leap' && twice
    ? (p.leaps < 1 ? leapTime - (p.leapT || 0) : 0) : p.cds[id] || 0;
  return remaining > 0 && remaining <= SKILL_GRACE && remaining <= p.bufT;
}
