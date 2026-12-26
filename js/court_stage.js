// Cues are relative to one move, not wall-clock time. The rig owns the joints
// and props. Here we move the whole actor, even with a stand-in body.
import { lastBreath } from './court_feedback.js';
import { sfx } from './audio.js';
import { DANGER } from './fx.js';
import { Turn, point } from './court_moves.js';
import { HIT } from './shelfcues.js';
import { inFan, cueProgress } from './court_rules.js';

export const GOLD = 0xffc859, WATER = 0x86dfff, SHADE = 0x4e2a9c;
export const ease = (t) => t * t * (3 - 2 * t);

export function cue(e, move, seconds, legacy = 'blow', wind = false) {
  const M = e.m;
  if (e.cast && e.poseElapsed < e.cast.duration) e.cast.stop?.();
  e.cast = null;
  Object.assign(M.court, { move, progress: 0, phase: e.phase ?? e.leader?.phase ?? 1 });
  M.move = legacy;
  e.poseTime = seconds;
  e.poseElapsed = e.poseHit = 0;
  e.winding = wind;
  M.atk = wind ? 0.15 : 0;
}

// Wrap just this instance. No edits to host.js or the painted model are needed.
// The engine resets root position/rotation/scale before every live update.
export function stage(e, animate) {
  const M = e.m, update = M.update;
  e.rigged = !!(M.play || M.host?.play);
  M.court = { move: 'idle', progress: 0, phase: 1, crowned: false };
  M.update = function (t, dt, mv) {
    const c = M.court;
    c.phase = e.phase ?? e.leader?.phase ?? 1;
    e.poseElapsed += dt;
    c.progress = cueProgress(e.poseElapsed, e.poseTime, e.poseHit, HIT);
    if (e.winding && M.atk > 0 && M.atk < 1) {
      M.atk = 0.15 + 0.71 * Math.min(1, e.poseElapsed / (e.poseHit || e.poseTime));
    }
    animate?.(e, c, t, dt);
    update.call(M, t, dt, mv);
  };
}

// Scenery outlives the boss's final hit. Attach its lifetime to the rig so it
// also leaves on a retry, a change of destination or a return to the title.
export function scenery(g, e, group) {
  const free = e.m.free;
  g.scene.add(group);
  e.m.free = () => {
    group.removeFromParent();
    const materials = new Set(), geometry = new Set();
    group.traverse((o) => {
      if (o.geometry && !o.geometry.userData.keep) geometry.add(o.geometry);
      if (o.material && !o.material.userData.keep) materials.add(o.material);
    });
    for (const m of materials) m.dispose();
    for (const geo of geometry) geo.dispose();
    free();
  };
  return group;
}

// A prop bound to a single turn. Interrupting a cast retires it and its warning.
export function effect(m, mesh, duration, tick) {
  const it = m.g.fx.add(mesh, duration * m.q, tick);
  m.e.marks.push(it);
  return it;
}

export class CourtTurn extends Turn {
  cue(move, duration, legacy, wind) {
    cue(this.e, move, duration * this.q, legacy, wind);
  }
  // The painted strike keys are at 60%. Keep the key in sync with the
  // warning even when the wind-up is longer than the return to rest.
  wind(move, impact, duration, legacy = 'blow') {
    this.cue(move, duration, legacy, true);
    this.e.poseHit = impact * this.q;
    this.warn(impact);
  }
  warn(impact) {
    const { e, g } = this, duration = impact * this.q;
    e.cast = { move: e.m.court.move, duration, stop: sfx('court', duration, g.pan(e.x)) };
  }
  end(duration, rest) {
    super.end(duration, rest);
    this.at(duration, () => {
      const idle = this.e.fight.idle;
      cue(this.e, idle ?? 'idle', idle ? 1 : 0);
      this.e.notice = '';
    });
  }
  // Snapshot the same sector for the floor, the weapon trail and the hit test.
  fan(from, yaw, r, half, delay, result, dir = 1) {
    const { e, g } = this, q = point(from);
    this.mark('cone', q.x, q.z, { yaw, r, half, dur: delay });
    this.at(delay, () => {
      this.strike();
      const hit = g.blow(e, (x, z) => inFan(q, yaw, r, half, x, z), e.dmg);
      g.fx.slash(q.x, 1, q.z, yaw, r, 2 * half, dir, { c: DANGER, c2: GOLD });
      sfx('swing', 0.9, g.pan(q.x));
      result?.(hit);
    });
  }
}

// Keep a real animated body for the outro. bossFell cancels every attack and
// reward timers start only when the motion finishes.
export function finishFight(g, e, duration) {
  g.bossFell(e);
  g.outro = e;
  e.cleanup?.();
  e.fight.outro?.(g, e);
  const M = e.m, root = M.root;
  cue(e, 'death', duration);
  // The painted crown drops from the queen during her death cue.
  M.court.crowned = e.who === 'doves';
  g.fx.ring(e.x, e.z, 7, GOLD, 0.65);
  g.shake(0.7);
  g.freeze = 0.1;
  let t = 0;
  g.tasks.push((dt) => {
    t += dt;
    root.position.set(e.x, 0, e.z);
    root.rotation.set(0, e.face, 0);
    root.scale.setScalar(e.size);
    M.update(g.time + e.ph, dt, 0);
    lastBreath(g, e, t / duration);
    // Detached props keep moving after the pose finishes. A generic shatter
    // would rebuild the intact model, including Pascal's broken shield.
    if (t < duration + (e.fight.settle ?? 0.55)) return true;
    g.fx.sparks(e.x, 1.5, e.z, 28, [GOLD, 0xfff1c8], 11);
    g.bossSpoils(e);
    return false;
  });
}
