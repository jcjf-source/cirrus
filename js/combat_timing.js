// All values in seconds. Hit pause and the two slow-motion effects run
// against the frame clock, even while the world itself is slowed.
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

export const FULL_CHARGE = 0.3;
export const GLEAM = FULL_CHARGE - 0.05;
export const AUTO_SLAM = FULL_CHARGE + 0.22;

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
