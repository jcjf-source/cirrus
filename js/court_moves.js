// Shared vocabulary for the courts. All timings go through bossTurn, so Tailwind
// speeds up the warning and the hit together and a dead boss cannot finish a cast.
import { sfx } from './audio.js';
import { boltOf, gore, land, ram, strike, wake } from './ruler_fx.js';

const { sin, cos, PI, hypot, atan2 } = Math;
export const point = ({ x, z }) => ({ x, z });
export const distance = (a, b) => hypot(a.x - b.x, a.z - b.z);
export const direction = (a, b) => atan2(b.x - a.x, b.z - a.z);
export const offset = (p, yaw, d) => ({ x: p.x + sin(yaw) * d, z: p.z + cos(yaw) * d });
export const between = (p, a, b, r) => {
  const dx = b.x - a.x, dz = b.z - a.z,
    t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1);
  return t >= 0 && t <= 1 && hypot(p.x - a.x - dx * t, p.z - a.z - dz * t) <= r;
};
const GOLD = 0xffc859, SHADE = 0x6543c9;

export class Turn {
  constructor(g, e) {
    const { at, mark, live, q, two } = g.bossTurn(e);
    Object.assign(this, { g, e, at, mark, live, q, two, B: e.B, p: g.p });
    this.origin = point(e);
    this.target = point(g.p);
    this.yaw = e.face = direction(e, g.p);
    e.fix = true;
    e.m.move = 'blow';
    e.m.atk = 0.15;
    if (!e.fight) sfx('warn', 0.75 * q, g.pan(e.x));
  }
  // Timed moves resolve after the rig update. Leave the release at 1 for
  // the next animation tick, then let the rig finish the selected motion.
  strike() {
    if (this.e.m.atk === 1) return;
    this.e.m.atk = 1;
    this.at(0, () => { this.e.m.atk = 0; });
  }
  // During the last few tenths of a second the boss is free to close distance.
  end(duration, rest = 0.8) {
    this.e.next = (duration + rest) * this.q;
    this.at(duration, () => {
      this.e.fix = false;
      this.e.m.atk = 0;
      this.e.sealed = null;
    });
  }
  exposed(t = 1.7) {
    const { g, e } = this;
    e.vuln = t;
    e.sag = 0.55;
    g.num(e, 'Exposed', 'crit');
    g.fx.sparks(e.x, 1.6, e.z, 14, [GOLD], 7);
    g.shake(0.32);
  }
  // Watch a moving target until the cue is resolved or the turn is cancelled.
  during(duration, tick) {
    let elapsed = 0;
    this.g.tasks.push((dt) => {
      if (!this.live()) return false;
      elapsed += dt / this.q;
      return tick(Math.min(1, elapsed / duration), dt) !== false && elapsed < duration;
    });
  }
  // An on-hit counter can kill the boss or cut the Widow down before
  // blow() returns. Only the turn still in control can finish its move.
  impact(inside, damage, move, result) {
    const hit = this.g.blow(this.e, inside, this.e.dmg * damage, 'boss', move);
    if (result && this.live()) result(hit);
  }
  // Fixed danger circle, with optional counterplay on impact.
  pulse(position, r = 3, delay = 1, damage = 1, result) {
    const { g, e, move } = this, { x, z } = position;
    this.mark('circle', x, z, { r, dur: delay });
    this.at(delay, () => {
      this.strike();
      land(g, e, x, z, r);
      sfx('boom', 0.55, g.pan(x));
      this.impact((a, b) => hypot(a - x, b - z) <= r, damage, move, result);
    });
  }
  line(from, to, width = 3, delay = 1, damage = 1, result) {
    const a = point(from), b = point(to), yaw = direction(a, b), len = distance(a, b);
    if (len < 0.1) return this.pulse(a, width / 2, delay, damage, result);
    const move = this.move;
    this.mark('line', a.x, a.z, { w: width, len, yaw, dur: delay });
    this.at(delay, () => {
      const { g, e } = this;
      this.strike();
      strike(g, e, a, b, width);
      sfx('swing', 0.55, g.pan(a.x));
      this.impact((x, z) => between({x, z}, a, b, width / 2), damage, move, result);
    });
  }
  // Red lanes cover the full court along one axis. Leave a traversable gap.
  lanes(gap, yaw = 0, delay = 1.4, stride = 0) {
    for (let i = -3; i <= 3; i++) {
      if (i === gap) continue;
      const m = offset(this.B, yaw + PI / 2, i * 5);
      this.line(offset(m, yaw, -16), offset(m, yaw, 16), 5, delay + (i + 3) * stride, 0.92);
    }
  }
  volley(from, count, yaw = this.yaw, spread = PI * 2, speed = 7, curl = 0) {
    const { g, e } = this;
    this.strike();
    for (let i = 0; i < count; i++) {
      const f = yaw + spread * ((i + 0.5) / count - 0.5);
      g.shoot(from.x, from.z, f, speed, e.dmg * 0.63, 0.32, { curl, telegraph: 'boss', move: this.move, look: boltOf(e) });
    }
    sfx('choir', 0.5, g.pan(from.x));
  }
  // Run the full length of the marked lane and leave the crown exposed on a miss.
  rush(to, delay = 1, width = 3.6, miss = true) {
    const { g, e, move } = this, start = point(e), reach = width / 2;
    e.m.move = 'charge';
    const stop = g.world.clampPos(point(to), e.r + 0.2);
    // The moving hit circle reaches behind the first step and beyond
    // the last. A wall may also have deflected the destination.
    const yaw = e.face = direction(start, stop), back = offset(start, yaw, -reach);
    this.mark('line', back.x, back.z, { len: distance(start, stop) + width, w: width, yaw, dur: delay });
    this.at(delay, () => {
      let hit = false, touched = false;
      const inside = (x, z) => hypot(x - e.x, z - e.z) < reach;
      this.strike();
      ram(g, e, yaw, distance(start, stop), width);
      sfx('heavy');
      this.during(0.52, (u, dt) => {
        e.x = start.x + (stop.x - start.x) * u;
        e.z = start.z + (stop.z - start.z) * u;
        wake(g, e, yaw, dt, width * 0.36);
        if (!touched) {
          touched = inside(g.p.x, g.p.z);
          if (touched) gore(g, e, yaw);
          hit = g.blow(e, inside, e.dmg * 1.2, 'boss', move) || (touched && g.practice?.safe && !(g.p.inv > 0));
          if (!this.live()) return false;
        }
        if (u === 1) {
          land(g, e, e.x, e.z, width);
          g.shake(0.5);
          if (!hit && miss) this.exposed(2.3);
        }
      });
    });
  }
  // A violet spot is safe from the whole-floor attack. Some shelters subsequently collapse.
  shelter(position, r, delay = 1.9, collapse = false, drift = 0) {
    const { g, e, B } = this;
    const spot = point(position);
    this.mark('circle', B.x, B.z, { r: B.r, dur: delay, a: 0.65 });
    this.mark('circle', spot.x, spot.z, { r, c: SHADE, solid: 1, dur: delay, track: (m, t) => {
      spot.x = position.x + drift * (t - 0.5);
      m.position.x = spot.x;
    } });
    this.at(delay, () => {
      g.blow(e, (x, z) => hypot(x - spot.x, z - spot.z) > r, e.dmg * 1.25);
      if (!this.live()) return;
      g.fx.ring(spot.x, spot.z, r, SHADE);
      sfx('big', 0.5);
      if (collapse) this.pulse(spot, r, 0.95);
    });
  }
  // Gold means collect. A missed offering expires and never leaves a permanent ward.
  offering(position, duration, take, miss, radius = 2) {
    const { g } = this, q = point(position);
    const sign = this.mark('circle', q.x, q.z, { r: radius, c: GOLD, dur: duration });
    const beam = g.fx.beam(q.x, q.z, 0.5, GOLD, duration * this.q, 5);
    this.e.marks.push(beam);
    this.during(duration, (t) => {
      if (distance(q, g.p) < radius) {
        g.fx.kill(sign);
        g.fx.kill(beam);
        g.fx.ring(q.x, q.z, 3, GOLD);
        sfx('ready');
        take?.();
        return false;
      }
      if (t === 1) miss?.();
    });
  }
  guards(kind, count, radius = 5, centre = this.B) {
    const { g, e } = this;
    const alive = () => g.foes.filter((f) => f.pack === 'boss' && !f.dead && f !== e);
    const need = count - alive().length;
    for (let i = 0; i < need; i++) {
      const q = offset(centre, this.yaw + i * 2 * PI / need, radius);
      const f = g.spawn(kind, q.x, q.z, g.bossAt, 'boss', false, true);
      f.xpk = 0;
      e.m.follower?.(f, i); // some rulers bring their own
      g.entrance(f, 'beam', i * 0.06);
    }
    return () => alive().length;
  }
}
