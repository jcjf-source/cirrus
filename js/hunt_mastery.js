// A path change retires this object. A projectile already in the air may
// finish its flight, but cannot bank charges for a different discipline.
import { BowSets } from './hunt_set_combat.js';
import { logPath } from './path_record.js';
import { along, bearing, flight, gap, point } from './arrow_paths.js';
import { anchored, targetable } from './chain_rules.js';
import { huntPath, huntRank } from './hunting_skills.js';
import { callFlock } from './hunting_birds.js';

const BRASS = 0xffbd62, PEARL = 0xffefd1, SKY = 0x8fdbff;
export class HuntMastery {
  constructor(q) {
    this.q = q;
    const { s } = q.g;
    this.path = huntPath(s);
    this.rank = huntRank(s, this.path);
    this.links = this.plumes = 0;
    this.gear = new BowSets(q);
  }
  cut(pin, foe) {
    if (this.path !== 'gaoler' || pin.linked) return;
    pin.linked = true;
    this.gear.brand(foe);
    logPath(this.q.g, 'gaoler', 'setup');
    if (this.rank < 4) return;
    this.links = Math.min(3, this.links + 1);
    this.q.g.fx.ring(pin.x, pin.z, .75, BRASS, .18);
  }
  recall(home, count, debt, aimed) {
    this.gear.recall(home, debt, aimed);
    if (this.rank < 4) return;
    const { g } = this.q;
    if (this.links && count) {
      g.p.um = Math.min(100, g.p.um + 6 * this.links);
      if (this.links >= 2 && this.rank === 5) {
        this.slam = { ...home, at: g.time + .5, r: 4 * Math.sqrt(1 + g.st.area), debt };
        g.fx.ring(home.x, home.z, this.slam.r, BRASS, .5);
      }
      this.links = 0;
    }
    if (this.nest && g.time < this.nest.until && count >= 3) {
      callFlock(this.q, this.nest, 3, .6, 'migration');
      this.nest = null;
    }
  }
  step(origin) {
    if (!this.plumes) return;
    callFlock(this.q, origin, this.plumes, .75, 'glove');
    if (this.rank === 5 && this.plumes === 3) {
      this.nest = { ...origin, until: this.q.g.time + 6 };
      this.q.g.fx.ring(origin.x, origin.z, 1.6, SKY, .55);
    }
    this.plumes = 0;
  }
  contact(shot, foe, far) {
    if (shot.mastery !== this) return;
    const { g } = this.q, info = shot.hitInfo;
    if (this.path === 'gaoler') this.gear.turn(shot, foe);
    if (this.path === 'falconer') this.gear.familiar(shot, foe);
    if (this.path === 'marksman') this.gear.release(shot, foe);
    const snap = shot.snap && far;
    if (this.path === 'gaoler' && shot.call && !shot.royal && !shot.ghost && !shot.call.landed) {
      shot.call.landed = true;
      logPath(g, 'gaoler', 'payoff');
    }
    if (this.path === 'marksman' && far && !shot.farHit) {
      shot.farHit = true;
      logPath(g, 'marksman', 'setup');
      if (snap || !shot.closeSight && info.charged && info.heavy) logPath(g, 'marksman', 'payoff');
    }
    if (this.path === 'falconer' && !shot.plucked && ['hawks', 'lostfalcon'].includes(info.credit)) {
      shot.plucked = true;
      logPath(g, 'falconer', 'payoff');
      if (this.rank < 4) return;
      this.plumes = Math.min(3, this.plumes + 1);
      g.fx.ring(g.p.x, g.p.z, .42 + this.plumes * .17, SKY, .18);
    }
    if (this.rank < 4 || this.path !== 'marksman') return;
    if ((snap || far && !shot.closeSight && info.charged && info.heavy) && !foe.dead && !shot.marked) {
      shot.marked = true;
      this.mark = { foe, until: g.time + 5, perfect: snap || shot.perfectMark };
      g.fx.ring(foe.x, foe.z, foe.r + .65, PEARL, .36);
    }
    if (this.mark?.foe !== foe || g.time >= this.mark.until || !shot.returning || shot.royal || shot.ghost || !shot.call) return;
    const { perfect } = this.mark;
    this.mark = null;
    const at = point(foe);
    if (!foe.dead) g.hit(foe, 1.75, { proc: true, arrow: true, credit: 'whitehart', knock: 0, guard: 2, debt: info.debt });
    g.fx.star(at.x, 1, at.z, 1.6, PEARL);
    if (!perfect || this.rank < 5) return;
    logPath(g, 'marksman', 'final');
    const heading = bearing(shot.from, at);
    for (const sign of [-1, 1]) {
      const yaw = heading + sign * .94;
      const blade = flight(along(at, yaw, -3.4), along(at, yaw, 4.6), {
        echo: true, speed: 37, width: .48, mult: .9,
        hitInfo: { proc: true, credit: 'scissors', knock: 0, debt: info.debt },
      });
      // Resolve the marked body at the crossing. The very same Recall
      // reels it away before the next flight update at low frame rates.
      if (targetable(foe)) {
        blade.hit.add(foe);
        this.q.strike(blade, foe);
      }
      this.q.flights.push(blade);
    }
  }
  update() {
    this.gear.update();
    const { g } = this.q;
    if (this.mark && (!targetable(this.mark.foe) || this.mark.until <= g.time)) this.mark = null;
    if (this.nest && this.nest.until <= g.time) this.nest = null;
    if (!this.slam || g.time < this.slam.at) return;
    const { x, z, r, debt } = this.slam;
    this.slam = null;
    logPath(g, 'gaoler', 'final');
    g.fx.ring(x, z, r, BRASS, .22);
    g.shake(.11);
    g.near(x, z, r, e => {
      if (targetable(e)) g.hit(e, 2, { src: 'fissure', proc: true, credit: 'lockdown', arrow: true,
        stun: anchored(e) ? 0 : .9, knock: 0, guard: 2.2, debt });
    });
  }
  buffs(list) {
    this.gear.buffs(list);
    const { g, pins } = this.q;
    if (this.links) list.push({ id: 'gaoler', name: 'Turn the Key', n: this.links });
    else if (this.path === 'gaoler' && pins.some(p => p.taut)) list.push({ id: 'chain', name: 'Taut chains', n: pins.filter(p => p.taut).length });
    if (this.mark) list.push({ id: 'marksman', name: 'The White Hart', t: this.mark.until - g.time });
    else if (this.path === 'marksman' && g.p.tgt && targetable(g.p.tgt) &&
      (this.gear.close ? gap(g.p, g.p.tgt) <= 5 : gap(g.p, g.p.tgt) > 7))
      list.push({ id: 'marksman', name: this.gear.close ? 'Far Sight · close' : 'Far Sight', n: '+30%' });
    if (this.plumes) list.push({ id: 'falconer', name: 'On the Glove', n: this.plumes });
    if (this.nest) list.push({ id: 'whirl', name: 'Migration', t: this.nest.until - g.time });
  }
}
