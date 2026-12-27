// The HUD uses the same elapsed seconds as the animated pose. No wall
// clock timeout can release a warning through pause, slow motion or a cut.
const moves = {
  brace: 'Shield rush', steps: 'Rippling steps', swing: 'Mace sweep', slam: 'Overhead slam',
  gust: 'Wing gust', dive: 'Talon dive', scream: 'Scream', wire: 'Thorn wire',
  sweep: 'Wide sweep', slap: 'Rising wave', vault: 'Over the rim',
  snap: 'Leave the shade', thrust: 'Lance', spin: 'Spark wheel', tendrils: 'Grasping shadow',
  drop: 'Falling Widow', travel: 'Silk lash', lash: 'Whip',
  hop: 'Hop', pray: 'Prayer', scatter: 'Scatter', split: 'Watch the seed',
  reap: 'Reaping sweep', return: 'Backswing', furrow: 'Furrows',
  thorn: 'Thorns', honey: 'Honey', frost: 'Frost',
  row: 'Rising row', column: 'Rising column', crawl: 'Lunge', gnash: 'Gnash', crumbs: 'Feeding trail',
};

export function windup(e) {
  if (e.dead) return null;
  if (e.cast) {
    const mark = e.cast;
    if (e.poseElapsed >= mark.duration || e.m.court.move !== mark.move) return null;
    return { label: moves[mark.move], progress: e.poseElapsed / mark.duration };
  }
  // The two rulers use timed ground marks rather than the court pose rig.
  // Several spears or windfalls can overlap. Keep the soonest impact visible.
  if (!e.marks?.length) return null;
  let next;
  for (const m of e.marks) {
    if (!m.tell || m.dead || m.t >= m.dur) continue;
    if (!next || m.dur - m.t < next.dur - next.t) next = m;
  }
  return next ? { label: next.tell, progress: next.t / next.dur } : null;
}

// Pull back just enough for the top of the arriving model to clear the
// nameplate. Use its posed height, so a submerged Guest stays close. Ease
// out before the first attack and leave any wider objective shot alone.
export function entranceDistance(e, distance, focusZ, pitch, fov, height) {
  if (!e?.fight || e.cycle || e.phase !== 1 || e.dead || !(e.next > 0)) return distance;
  const t = Math.min(1, e.next / 0.86, e.m.court.move === 'enter' ? e.poseElapsed / 0.44 : 1);
  const above = Math.max(0, e.m.root.position.y + e.m.h * e.size - 0.8);
  const ahead = focusZ - e.z;
  const top = Math.min(0.31, Math.max(0.17, (height <= 520 ? 92 : 154) / height));
  const slope = (1 - 2 * top) * Math.tan(fov * Math.PI / 360);
  const s = Math.sin(pitch), c = Math.cos(pitch);
  const need = (above * c + ahead * s) / slope + above * s - ahead * c;
  const extra = Math.max(0, Math.min(distance * 0.78, need + 1.8 - distance));
  return distance + t * t * (3 - 2 * t) * extra;
}

// Frame the entrance and final pose without locking player movement. Limit
// the pull on the camera when the player is at the far edge of the court.
export function actorFocus(e, p) {
  if (!e) return;
  const focus = e.fight?.focus?.(e);
  if (focus) return focus;
  if (!e.fight || !['enter', 'death'].includes(e.m.court.move)) return;
  const dx = e.x - p.x, dz = e.z - p.z;
  const t = Math.min(1, 12 / (Math.hypot(dx, dz) || 1));
  return { x: p.x + dx * t, z: p.z + dz * t };
}
