// The HUD uses the same elapsed seconds as the animated pose. No wall
// clock timeout can release a warning through pause, slow motion or a cut.
import { lethalMove } from './realms.js';

const moves = {
  brace: 'Shield rush', steps: 'Rippling steps', swing: 'Mace sweep', slam: 'Overhead slam',
  gust: 'Wing gust', dive: 'Talon dive', scream: 'Scream', wire: 'Thorn wire',
  sweep: 'Wide sweep', slap: 'Rising wave', vault: 'Over the rim',
  shade: 'Follow the shade', snap: 'Leave the shade', thrust: 'Lance', spin: 'Spark wheel', tendrils: 'Grasping shadow',
  drop: 'Falling Widow', travel: 'Silk lash', lash: 'Whip',
  hop: 'Hop', pray: 'Prayer', scatter: 'Scatter', split: 'Watch the seed',
  reap: 'Reaping sweep', return: 'Backswing', furrow: 'Furrows',
  thorn: 'Thorns', honey: 'Honey', frost: 'Frost',
  row: 'Rising row', column: 'Rising column', crawl: 'Lunge', gnash: 'Gnash', crumbs: 'Feeding trail',
  kindling: 'Fire trail', braids: 'Burning braids', pyre: 'Funeral pyre', sparks: 'Sparks',
  bailiffRush: 'Wax charge', irons: 'Hot irons', waxPress: 'Wax press',
  lastLight: 'Last flame', hood: 'Falling hood', shears: 'Shears',
  blackout: 'Leave the light', paperCut: 'Paper rush', shroud: 'Shroud', shroudCore: 'Closing shroud',
  downbeat: 'Downbeat', baton: 'Baton sweep', staves: 'Staves',
  bellTongue: 'Iron clapper', toll: 'Toll', peal: 'Near peal', afterPeal: 'Far peal',
  shatter: 'Find the shadow', glassFan: 'Glass fan', facets: 'Cut glass',
  reply: 'Reply', shutters: 'Shutters', hush: 'Hush', quiet: 'Last word',
  pole: 'Pole sweep', lampStamp: 'Lantern stamp', throwLamp: 'Falling lantern', chainCast: 'Chain throw',
  yank: 'Chain return', sting: 'Sting', darkRush: 'Dark rush', double: 'Your shadow', eclipse: 'Follow shade',
  palm: 'Palm slam', handSweep: 'Hand sweep', clap: 'Clap', refrain: 'Ring of voices',
  stave: 'Find the gap', serpent: 'Serpent', wall: 'Cross the wall', bite: 'Bite', lastBite: 'Last breath', canon: 'Voice beam',
};

export function windup(e) {
  if (e.dead) return null;
  if (e.cast) {
    const mark = e.cast;
    if (e.poseElapsed >= mark.duration || e.m.court.move !== mark.move) return null;
    return { label: moves[mark.move], progress: e.poseElapsed / mark.duration };
  }
  // A ruler can have several ground warnings at once. Give a lethal
  // cast priority over an echo and otherwise show the soonest impact.
  if (!e.marks?.length) return null;
  let next, fatal = false;
  for (const m of e.marks) {
    if (!(m.tell || moves[m.attack]) || m.dead || m.t >= m.dur) continue;
    const lethal = !!m.attack && lethalMove(e.who, m.attack);
    if (!next || (lethal && !fatal) || (lethal === fatal && m.dur - m.t < next.dur - next.t)) {
      next = m;
      fatal = lethal;
    }
  }
  if (next?.attack) return { move: next.attack, label: moves[next.attack], progress: next.t / next.dur };
  return next ? { label: next.tell, progress: next.t / next.dur } : null;
}

// Keep the arriving actor below the nameplate until the player closes in.
// Reserve room for the visible height only: the Guest can be submerged.
export function entranceDistance(e, distance, p, pitch, fov, frame) {
  if (!e?.fight || e.dead || !frame || !p || e.z >= p.z) return distance;
  const above = Math.min(6, Math.max(0, e.m.root.position.y + e.m.h * e.size));
  const rise = above * Math.cos(pitch) + (p.z - e.z) * Math.sin(pitch);
  const room = Math.min(0.73, frame.bottom) - frame.title;
  return Math.max(distance, Math.min(distance * 2, rise / (2 * Math.tan(fov * Math.PI / 360) * room)));
}

// Frame the entrance and final pose without locking player movement. Limit
// the pull on the camera when the player is at the far edge of the court.
export function actorFocus(e, p) {
  if (!e) return;
  const focus = e.fight?.focus?.(e, p) ?? e.frameTarget?.(p);
  if (focus) return focus;
  if (!e.fight || !['enter', 'death'].includes(e.m.court.move)) return;
  const dx = e.x - p.x, dz = e.z - p.z;
  const t = Math.min(1, 12 / (Math.hypot(dx, dz) || 1));
  return { x: p.x + dx * t, z: p.z + dz * t };
}
