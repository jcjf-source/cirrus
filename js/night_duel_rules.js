// Distances are world metres. Pick positions relative to this ring, even
// when a cast starts in a corner or the caster and player nearly coincide.
const { sin, cos, PI, hypot, atan2 } = Math;
const distance = (p, q) => hypot(p.x - q.x, p.z - q.z);

export function inCourt(B, p, margin) {
  const f = Math.min(1, (B.r - margin) / (distance(B, p) || 1));
  return { x: B.x + (p.x - B.x) * f, z: B.z + (p.z - B.z) * f };
}

// Pick a spot about one second's walk away. Try either side of the
// approach first, then turn towards open ground. Never require a trip
// across the court or a route straight through the boss.
export function sidestep(B, p, boss, step, margin, side = 1) {
  const yaw = atan2(p.x - boss.x, p.z - boss.z);
  let best, score = -Infinity;
  for (let i = 0; i < 24; i++) {
    const a = yaw + (0.5 + i / 12) * PI * side;
    const q = inCourt(B, { x: p.x + step * sin(a), z: p.z + step * cos(a) }, margin);
    const angle = atan2(q.x - p.x, q.z - p.z);
    const d = distance(p, q), clearance = distance(q, boss);
    const away = cos(angle - yaw);
    const rank = Math.min(1, d / step) * 4 + Math.min(1, clearance / 6) * 4 -
      Math.max(0, -away - 0.2) * 4 - Math.min(i, 24 - i) * 0.03;
    if (rank > score) { best = q; score = rank; }
  }
  return best;
}

export function waxPool(B, p, boss, side) {
  const aim = sidestep(B, p, boss, 6.6, 2.7, side);
  const len = distance(boss, aim);
  const ratio = Math.min(0.8, 7.4 / (len || 1));
  const q = inCourt(B, { x: boss.x + (aim.x - boss.x) * ratio, z: boss.z + (aim.z - boss.z) * ratio }, 2.24);
  return { ...q, aim };
}

// The lamp should give melee fighters a usable arc next to the boss.
export function lightPool(B, p, boss, side) {
  const a = atan2(p.x - boss.x, p.z - boss.z) + 0.34 * side;
  // Slide round the caster instead of clipping the disc to the rim.
  // This preserves room between the lamp and the body to swing.
  for (let i = 0; i <= 24; i++) for (const dir of [side, -side]) {
    const yaw = a + dir * i * PI / 24;
    const q = { x: boss.x + 4.3 * sin(yaw), z: boss.z + 4.3 * cos(yaw) };
    if (distance(B, q) <= B.r - 3.2) return q;
  }
  return inCourt(B, boss, 3.2);
}

// The clapper comes from a fixed point, with a playable spot behind the
// bell on the same diameter. On a wall, favour a tangent over a short run.
export function bellSetup(B, p, boss, side) {
  const approach = atan2(p.x - boss.x, p.z - boss.z);
  let best, score = -Infinity;
  for (let i = 0; i < 48; i++) {
    const a = approach + (i / 24 + 0.23) * PI * side;
    const q = d => ({ x: boss.x + sin(a) * d, z: boss.z + cos(a) * d });
    const behind = q(3.9);
    if (distance(behind, B) > B.r - 0.92) continue;
    let reach = 10;
    while (reach > 3 && distance(q(-reach), B) > B.r - 0.62) reach -= 0.5;
    if (reach <= 3) continue;
    const source = q(-reach);
    const rank = 0.64 * reach - 0.33 * distance(behind, p) - 0.15 * Math.min(i, 48 - i);
    if (rank > score) { score = rank; best = { behind, source }; }
  }
  return best;
}

// Three distinct panes, even if the one with a shadow is on the edge.
export function panes(B, p, boss, side) {
  const shade = sidestep(B, p, boss, 6, 3, side);
  const a = atan2(shade.x - B.x, shade.z - B.z);
  const other = sign => ({
    x: B.x + sin(a + sign * 2.09) * 7,
    z: B.z + cos(a + sign * 2.09) * 7,
  });
  return [shade, other(side), other(-side)];
}

export function hear(state, act, elapsed) {
  if (act && act.id !== 'arrive' && act.id !== 'dodge' &&
      (act !== state.action || (act.id === 'whirl' && elapsed >= state.nextWhirl))) {
    state.count = Math.min(6, state.count + 1);
    state.nextWhirl = elapsed + 0.65;
  }
  state.action = act;
  return state.count;
}

// Step the camera far enough back for the cue and the character. Avoid
// snapping to a distant boss while a refuge is the current objective.
export function duelFocus(e, p) {
  const q = e.duel?.focus;
  if (!q || p.dead) return;
  const span = Math.max(10, Math.abs(q.x - p.x) + 8, Math.abs(q.z - p.z) * 0.8 + 7);
  return { x: q.x, z: q.z, span };
}
