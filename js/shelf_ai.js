import { angDiff } from './gfx.js';
import { sfx } from './audio.js';
import { inLane, partitionPlan, releaseFlock } from './shelf.js';
import { gather } from './flock.js';
import { follow } from './attack_shapes.js';
import { championReach } from './champions.js';
import { raisePanels, removePanel, waterJet } from './partitions.js';

const { sin, cos, hypot, PI, atan2 } = Math;

function usher(g, e, dt, d, ang, go, speed) {
  const reach = 3.9 * championReach(e);
  if (e.st === 'chase') {
    if (d > reach * 0.77) go(ang, speed);
    else if (e.cd <= 0 && g.may(e, 'melee')) {
      e.face = ang;
      e.m.move = 'blow';
      g.wind(e, 1, 'cone', { r: reach, half: PI / 2, yaw: ang, track: follow(e) });
      g.tip('usher', 'The Usher bows before sweeping. Step behind the staff.');
    }
  } else if (e.w > 0) {
    e.sag = 0.4 * sin(PI * e.m.atk);
  } else {
    g.blow(e, (x, z) => hypot(x - e.x, z - e.z) <= reach &&
      Math.abs(angDiff(e.face, atan2(x - e.x, z - e.z))) <= PI / 2, e.dmg, 'enemy', 'bow');
    g.fx.slash(e.x, 1, e.z, e.face, reach, PI, 1, { c: 0xff684e, c2: 0xffe0a0, dur: 0.26 });
    sfx('swing', 1, g.pan(e.x));
    e.m.atk = 1;
    g.land(e, 1.1);
    e.cd = 1.75;
  }
}

function shatterBasin(g, e, panel) {
  e.m.shatter?.();
  if (panel) removePanel(g, panel, true);
  g.land(e, 0.35);
  e.stun = e.vuln = 2.15;
  e.cd = 3.4;
  e.sag = 0.5;
  e.vx = -sin(e.face) * 5;
  e.vz = -cos(e.face) * 5;
  g.num(e, 'Basin shattered', 'crit');
  g.fx.shards(e.x, 1, e.z, 20, [0xfff1d2, 0xffffff, 0xffbd5e], 8);
  g.fx.ring(e.x, e.z, 2.5, 0xffdd8a, 0.4);
  g.shake(0.4);
  sfx('shatter', 1, g.pan(e.x));
}

function keeper(g, e, dt, d, ang, go, speed) {
  if (e.st === 'chase') {
    if (d < 10.5 && e.cd <= 0 && g.may(e, 'rush', 0.55)) {
      e.face = ang;
      e.m.move = 'charge';
      e.lane = { yaw: ang, len: 14, w: 2.6 * championReach(e) };
      g.wind(e, 1.15, 'line', { ...e.lane, track: follow(e) });
      g.tip('keeper', 'Dodge the Keeper’s rush near a wall to shatter its basin.');
    } else if (d > 7) go(ang, speed);
    else if (d < 4.5) go(ang + PI, speed * 0.8);
    return;
  }
  if (e.st === 'wind') {
    e.sag = 0.23 * e.m.atk;
    if (e.w > 0) return;
    e.lane.x = e.x;
    e.lane.z = e.z;
    g.away(e);
    return;
  }
  const lane = e.lane, w = g.world;
  // Check the leading edge in short steps even on a slow frame. Stop before
  // dealing damage on the far side of a wall.
  const end = Math.min(lane.len, e.run + 21 * dt);
  while (e.run < end) {
    e.run = Math.min(end, e.run + 0.45);
    const x = lane.x + sin(e.face) * e.run, z = lane.z + cos(e.face) * e.run;
    const wall = w.solids.find((s) => hypot(s.x - x, s.z - z) < s.r + e.r * 0.8);
    if (wall) return shatterBasin(g, e, wall.panel);
    e.x = x;
    e.z = z;
    w.clampPos(e, e.r, false);
    if (hypot(x - e.x, z - e.z) > 0.005) return shatterBasin(g, e);
    if (!e.hitP && g.blow(e, (px, pz) => inLane(lane, px, pz) && hypot(px - x, pz - z) < lane.w / 2, e.dmg, 'enemy', 'basin')) {
      e.hitP = true;
      g.p.vx += sin(e.face) * 10;
      g.p.vz += cos(e.face) * 10;
    }
  }
  g.fx.mote(e.x, 0.35, e.z, { c: 0xffdf9a, s: 0.85, l: 0.28, vy: 1.3 });
  if (e.run >= lane.len) {
    g.land(e, 1.1);
    e.cd = 2.5;
  }
}

function runner(g, e, dt, d, ang, go, speed) {
  if (e.flock && !e.flock.some((f) => !f.dead)) releaseFlock(e);
  if (e.st === 'chase') {
    if (!e.flock && !e.called) {
      const birds = g.foes.filter((f) => f.kind === 'wisp' && !f.dead && !f.leader &&
        f.pack === e.pack && hypot(f.x - e.x, f.z - e.z) < 8);
      if (birds.length) {
        e.called = true;
        gather(g, e, birds);
        e.m.move = 'crown';
        g.wind(e, 0.76);
        g.fx.ring(e.x, e.z, 3.3, 0xffd369, e.w);
        g.tip('runner', 'Wisps guard the Dovecote Runner. Scatter them or pull the Runner away.');
        return;
      }
    }
    if (d > 7.5) go(ang, speed);
    else if (d < 3.6) go(ang + PI, speed * 0.85);
    else go(ang + (e.ph < 4.5 ? 1.57 : -1.57), speed * 0.55);
    if (d <= 10 && e.cd <= 0 && g.may(e, 'shot', 0.28)) {
      e.face = ang;
      e.m.move = 'blow';
      g.wind(e, 0.77);
      g.warnShot(e, 0.5, 1);
    }
  } else if (e.w <= 0) {
    if (e.m.move === 'crown') {
      if (e.flock) {
        e.crowned = true;
        g.num(e, 'Guarded', 'crit');
        sfx('choir', 0.6, g.pan(e.x));
      }
    } else {
      for (const a of [-0.18, 0.18]) g.shoot(e.x, e.z, e.face + a, 7, e.dmg, 0.28, { telegraph: 'enemy', shooter: e.kind, champion: e.elite?.id, move: 'crown' });
      sfx('bolt');
    }
    g.land(e, 0.5);
    e.cd = 2.1;
  }
}

function mason(g, e, dt, d, ang, go, speed) {
  if (e.st === 'chase') {
    if (d > 10) go(ang, speed);
    else if (e.cd <= 0 && g.may(e, 'shot', 0.4)) {
      const w = g.world;
      const plan = partitionPlan(e, g.p, w.lay.P[w.platformAt(g.p.x, g.p.z)], w.solids);
      e.face = ang;
      if (plan) {
        e.m.move = 'halo';
        g.wind(e, 1.5);
        raisePanels(g, e, plan);
        g.tip('mason', g.quiver ? 'Shoot through the marble to open a gap before the jet.' :
          'Cross the gap before the jet. Your blade can break the marble.');
      } else {
        // No room to build here. Fire a single bolt and try another spot.
        e.m.move = 'blow';
        g.wind(e, 0.85);
        g.warnShot(e, 0.9, 0.5); // start outside the chest plate
      }
    } else if (d < 5) go(ang + PI, speed);
    else go(ang + 1.57, speed * 0.38);
  } else if (e.w <= 0) {
    if (e.jet) {
      waterJet(g, e);
      e.cd = 5.6;
    } else {
      g.shoot(e.x, e.z, e.face, 8, e.dmg * 0.75, 0.28, { telegraph: 'enemy', shooter: e.kind, champion: e.elite?.id, move: 'spray' });
      sfx('bolt');
      e.cd = 1.8;
    }
    g.land(e, 0.85);
  }
}

export const shelfAI = { usher, keeper, runner, mason };
