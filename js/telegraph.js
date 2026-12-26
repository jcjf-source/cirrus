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
  const mark = e.cast;
  if (!mark || e.dead || e.poseElapsed >= mark.duration || e.m.court.move !== mark.move) return null;
  return { label: moves[mark.move], progress: e.poseElapsed / mark.duration };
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
