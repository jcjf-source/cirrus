// The moving ends of the Huntsman's chains. The quiver owns projectile
// lifetimes. This object owns the motion that can outlive those projectiles.
import { along, bearing, between, crosses, gap, point } from './arrow_paths.js';
import { anchored, CHAIN_CUT, clamp01, GRAPPLE_RANGE, grapplePin, haul, insideNet, LIFT_TIME,
  SLAM, smooth, swept, SWEEP_DAMAGE, targetable, tighten } from './chain_rules.js';
import { huntRank, HUNT } from './hunting_skills.js';
import { sfx } from './audio.js';

const PALE = 0x87ffdf, GOLD = 0xffc765, STEEL = [0xacfbee, 0xfff1ba, 0xffffff];

export class Chains {
  constructor(quiver) {
    this.q = quiver;
    this.g = quiver.g;
    this.pulls = new Map();
    this.hung = new Map();
    this.nets = [];
    this.last = new WeakMap();
    this.clink = 0;
  }
  clear() {
    for (const e of this.hung.keys()) e.y = e.vy = 0;
    this.pulls.clear();
    this.hung.clear();
    this.nets.length = 0;
    this.last = new WeakMap();
    this.previous = this.hand = null;
    this.clink = 0;
  }
  sound(k) {
    if (this.g.time < this.clink) return;
    this.clink = this.g.time + .14;
    sfx('iron', k);
  }
  get hook() { return grapplePin(this.q.pins, this.g); }
  startGrapnel(a, hook) {
    const { p, hero } = this.g;
    a.hook = hook;
    a.exit = between(p, hook, Math.min(1, GRAPPLE_RANGE / gap(p, hook)));
    a.yaw = hero.face = bearing(p, a.exit);
    a.travelled = 0;
    a.hit = new Set();
  }
  grapnel(a, t) {
    const g = this.g, { p } = g, old = point(p);
    const distance = gap(a.origin, a.exit) * t;
    haul(g.world, p, a.exit, distance - a.travelled, .5);
    a.travelled = distance;
    const width = .76 * Math.sqrt(1 + g.st.area);
    const mid = between(old, p, .5);
    g.near(mid.x, mid.z, gap(old, p) / 2 + width, e => {
      if (a.hit.has(e) || !targetable(e) || !crosses(old, p, e, width + e.r)) return;
      a.hit.add(e);
      g.hit(e, HUNT.leap.mult, { src: 'leap', credit: 'grapnel', arrow: true, launch: a.origin,
        knock: 0, gem: a.gem, debt: a.debt, guard: 1.5 });
    });
    this.q.scenery(old, p, width);
  }
  // One pull per monster per recall, even if it eats a whole crown. A
  // net or harpoon can replace a weaker tug. Bosses never leave their AI.
  pull(e, target, reach, stop = 0, priority = 0) {
    if (!targetable(e) || anchored(e)) return;
    const { g } = this;
    const d = gap(e, target), length = Math.min(reach, d - stop);
    if (length <= .08 || this.pulls.get(e)?.priority > priority) return;
    const to = between(e, target, length / d);
    const dur = .13 + Math.min(.29, length * .035);
    this.pulls.set(e, { to, length, dur, start: g.time, priority, t: 0 });
    e.vx = e.vz = 0;
    if (e.horde) e.sx = e.sz = 0;
    e.stun = Math.max(e.stun || 0, dur + .12);
    if (!e.horde || e.st === 'wind') g.cancel?.(e);
  }
  reel(shot, e) {
    const { call, to, hook, net } = shot, { g } = this;
    const priority = net ? 2 : hook ? 1 : 0;
    if (e.dead || anchored(e) || (call?.pulled.get(e) ?? -1) >= priority) return;
    call?.pulled.set(e, priority);
    const extra = shot.mastery === this.q.mastery && huntRank(g.s, 'gaoler') ? 2 : 0;
    if (net) this.pull(e, net.to, 10 + extra, .18, priority);
    else this.pull(e, to, (hook ? 8 : 3.4) + extra, e.r + .85, priority);
  }
  hang(e, wire) {
    if (anchored(e) || e.dead) return;
    e.vx = e.vz = e.vy = 0;
    e.stun = Math.max(e.stun || 0, LIFT_TIME + .2);
    this.hung.set(e, { start: this.g.time, debt: wire.debt, height: 0 });
    this.sound(2);
  }
  dragnet(left, right, home, call) {
    const { g } = this, mid = between(left, right, .5);
    const to = along(home, bearing(home, mid), Math.min(2.8, gap(home, mid) * .55));
    g.world.clampPos(to, .48);
    const net = { left, right, home, to, call, start: Math.max(g.time, left.ready, right.ready) };
    this.nets.push(net);
    return net;
  }
  sentence(shot, e) {
    const { g } = this, { call } = shot;
    if (shot.mastery !== this.q.mastery || call.sentenced || huntRank(g.s, 'gaoler') < 3) return;
    call.sentenced = true;
    const r = 2.8 * Math.sqrt(1 + g.st.area);
    g.fx.ring(e.x, e.z, r, GOLD, .32);
    g.near(e.x, e.z, r, f => g.hit(f, 2, { src: 'fissure', credit: 'sentence', proc: true, arrow: true,
      knock: 0, guard: 1.5, debt: shot.hitInfo.debt }));
    this.sound(6);
  }
  sweep(shot, old) {
    const { to: home, pos, call } = shot, { g } = this;
    const radius = gap(home, pos);
    g.near(home.x, home.z, radius + .26, e => {
      if (call.swept.has(e) || !targetable(e) || !swept(home, old, pos, e, e, .22 + e.r)) return;
      call.swept.add(e);
      g.hit(e, SWEEP_DAMAGE, { src: 'fissure', credit: 'reaper', arrow: true, launch: pos,
        proc: true, knock: 0, guard: 1.35, debt: shot.hitInfo.debt });
    });
    this.q.scenery(old, pos, .48);
  }
  lines() {
    const { g, q } = this, home = q.home;
    const sameHand = home === this.hand;
    const last = sameHand && this.previous || home;
    let cutting = false;
    for (const pin of q.pins) {
      if (pin.type !== 'normal' || pin.ready > g.time) continue;
      const taut = pin.taut && sameHand;
      if (!tighten(pin, home)) continue;
      cutting = true;
      if (!taut) {
        this.sound(2);
        g.fx.sparks(pin.x, .22, pin.z, 5, STEEL, 5);
      }
      // While slack, this pin has no cutting edge. Start at the current
      // line when it tightens, never backdate damage through the slack.
      for (const e of g.foes) {
        if (!targetable(e) || pin.cut.has(e)) continue;
        const old = taut && this.last.get(e);
        if (!swept(pin, taut ? last : home, home, old || e, e, e.r + .15)) continue;
        pin.cut.add(e);
        const hit = g.hit(e, CHAIN_CUT, { src: 'fissure', credit: 'links', proc: true, arrow: true, launch: pin,
          guard: 1.35, knock: 0 });
        if (!hit) continue;
        if (pin.mastery === q.mastery) q.mastery.cut(pin, e);
        if (!e.dead && pin.mastery === q.mastery && huntRank(g.s, 'gaoler') >= 2) g.bleed(e);
        g.fx.sparks(e.x, .45, e.z, 5, STEEL, 6);
        this.sound(2);
      }
    }
    if (cutting) for (const e of g.foes) {
      let pos = this.last.get(e);
      if (!pos) this.last.set(e, pos = {});
      pos.x = e.x;
      pos.z = e.z;
    }
    this.hand = home;
    this.previous = cutting ? point(home) : null;
  }
  update() {
    const { g } = this;
    for (const net of this.nets) {
      if (g.time < net.start) continue;
      if (net.t === undefined) {
        for (const e of g.foes) {
          if (!targetable(e) || anchored(e) || !insideNet(net.home, net.left, net.right, e)) continue;
          net.call.pulled.set(e, 2);
          this.pull(e, net.to, 10 + (net.call.mastery === this.q.mastery && huntRank(g.s, 'gaoler') ? 2 : 0), .18, 2);
        }
        g.fx.ring(net.to.x, net.to.z, 1.15, PALE, .36);
      }
      net.t = clamp01((g.time - net.start) / .34);
    }
    if (this.nets.length) this.nets = this.nets.filter(net => net.t !== 1);
    for (const [e, pull] of this.pulls) {
      const t = clamp01((g.time - pull.start) / pull.dur);
      if (!targetable(e) || anchored(e)) { this.pulls.delete(e); continue; }
      haul(g.world, e, pull.to, pull.length * (smooth(t) - smooth(pull.t)), e.r);
      pull.t = t;
      if (t >= 1) this.pulls.delete(e);
    }
    for (const [e, hung] of this.hung) {
      const t = clamp01((g.time - hung.start) / LIFT_TIME);
      if (!targetable(e) || anchored(e)) {
        this.hung.delete(e);
        if (!e.dead && !e.enter && !e.airborne && !e.hanging) e.y = e.vy = 0;
        continue;
      }
      e.vy = 0;
      e.y = hung.height = 1.75 * smooth(Math.min(1, t * 3)) * (1 - smooth(clamp01((t - .74) / .26)));
      if (t < 1) continue;
      this.hung.delete(e);
      g.fx.ring(e.x, e.z, 1.6, GOLD, .24);
      g.hit(e, SLAM, { src: 'chain', credit: 'gallows', arrow: true, knock: 0, guard: 1.35, debt: hung.debt, proc: true });
      this.sound(6);
    }
    this.lines();
  }
}
