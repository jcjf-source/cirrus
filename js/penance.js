// The masks live for one attempt. An attack pays out at most once, however
// many bodies its arc crosses. Shade swings and echoes never call connect().
import { PENITENT, SOUL_LIMIT, TITHE, PULSE_COUNT, PULSE_GAP } from './penitent_skills.js';
import { along, bearing, gap, point } from './arrow_paths.js';
import { armFragment } from './fragments.js';
import { roarGain, roarTime } from './skill_rules.js';
import { restoreDodge } from './star_combat.js';

const REACH = 11;
const available = e => e && !e.dead && !e.immune && !e.enter && !(e.born > .2);
const within = (p, e) => available(e) && gap(p, e) <= REACH + e.r;
const targeted = id => id === 'fissure' || id === 'whirl' || id === 'chain';
const casts = {
  fissure: ['rites', .54, .49], whirl: ['bearer', .46, .42], leap: ['absolve', .53, .41],
  chain: ['witness', .45, .43], roar: ['tithe', .67, .55], night: ['vespers', 0, 0],
};

export class Penance {
  constructor(g, view, strikeScenery) {
    this.g = g;
    this.view = view;
    this.scenery = strikeScenery;
    this.clear();
  }
  clear() {
    this.earned = this.red = this.beats = 0;
    this.last = this.curse = null;
    this.pending = [];
    this.resolving = null;
    this.view.clear();
  }
  begin() {
    this.clear();
    this.earned = this.g.practice?.kit === 'choir' ? SOUL_LIMIT : 1;
    this.sync();
  }
  get count() { return this.earned + this.red; }
  get cadence() {
    const p = this.g.p;
    return p.roar > 0 && p.roarMod === 'votive' ? 2 : 3;
  }
  // Two hits already banked when Votive starts still leave one hit to
  // earn. Preserve both if Fervour expires before the next swing.
  get progress() { return Math.min(this.beats, this.cadence - 1); }
  sync() {
    const { hero, st } = this.g;
    hero.souls = this;
    hero.fourth = !!st.fourth;
  }
  earn() {
    if (this.count >= SOUL_LIMIT) return;
    this.earned++;
    if (this.count === SOUL_LIMIT) this.beats = 0;
    this.view.gain(this.earned - 1);
  }
  // The curse belongs to a specific creature. Perjury must end when the
  // curse moves, expires or is spent, without disturbing other debuffs.
  get witness() {
    const c = this.curse;
    return c && c.until > this.g.time && !c.foe.dead ? c.foe : null;
  }
  perjury(e) { return this.witness === e && this.curse.mod === 'perjury'; }
  target(marked = false) {
    const { p, in: input, hero, foes } = this.g;
    const mark = this.witness;
    if (marked && within(p, mark)) return mark;
    const cursor = !input.touch && input.ground;
    const moving = Math.hypot(input.mx, input.my) > .25;
    const face = moving ? Math.atan2(input.mx, input.my) : hero.face;
    let best = null, score = Infinity;
    for (const e of foes) {
      if (!available(e)) continue;
      const d = gap(p, e) - e.r;
      if (d > REACH) continue;
      const angle = 1 - Math.cos(bearing(p, e) - face);
      const weight = cursor ? gap(cursor, e) - e.r : d + angle * (moving ? 2.2 : .7) - (p.tgt === e ? .7 : 0);
      if (weight < score) { score = weight; best = e; }
    }
    return best;
  }
  get inReach() { return this.g.foes.some(e => within(this.g.p, e)); }
  need(id, inReach) {
    if ((id === 'fissure' || id === 'whirl') && !this.count) return 'souls';
    if (id === 'leap' && !this.earned) return this.red ? 'ivory' : 'souls';
    if (id === 'roar') {
      if (this.count === SOUL_LIMIT) return 'masks';
      if (this.g.p.hp <= TITHE * this.g.st.life) return 'tithe';
    }
    if (targeted(id) && !(inReach ?? this.inReach)) return 'target';
    return '';
  }
  // One record of contact per physical swing. No on-kill dependency, and
  // no repeated counting from knots, wards or multiple Tide targets.
  connect(a, foe, mult) {
    if (!a.contact) a.contact = { foe, mult, sw: a.n === 2 ? 1.75 : 1, charged: a.pw === 1 };
    if (this.witness === foe) a.testimony = this.curse;
  }
  finishSwing(a, x, z, r) {
    const hit = a.contact, mark = a.testimony;
    this.view.swing(a, !!hit, x, z, r);
    if (!hit) return;
    this.last = hit;
    if (this.count < SOUL_LIMIT) {
      this.beats = this.progress + (mark ? mark.mod === 'accuser' ? 3 : 2 : 1);
      if (this.beats >= this.cadence) {
        this.beats %= this.cadence;
        this.earn();
      }
    }
    if (mark) {
      this.curse = null;
      const at = point(mark.foe), radius = 3.7 * Math.sqrt(1 + this.g.st.area);
      this.view.ring('chain', at, radius);
      this.g.near(at.x, at.z, radius, e => {
        const centre = e === mark.foe;
        if (!centre || mark.mod === 'recant') this.g.hit(e, hit.mult * (centre ? 1.5 : 1),
          { src: 'chain', proc: 1, knock: 3, debt: mark.debt, gem: mark.gem });
      });
    }
  }
  start(id, speed) {
    const g = this.g, { p, hero } = g, mod = g.s.mods[id];
    const [clip, length, release] = casts[id];
    const channel = id === 'night', interval = PULSE_GAP(mod), pulses = PULSE_COUNT(mod);
    const dur = channel ? interval * pulses : length / speed;
    const at = channel ? .5 / pulses : release;
    const target = targeted(id) ? this.target(id === 'fissure') : null;
    if (target) hero.face = bearing(p, target);
    hero.tumble = hero.spin = 0;
    p.act = { id, bell: true, t: 0, at, dur, clip, target, mod, pulses, interval, rang: 0 };
    if (channel) {
      p.mx = p.mz = 0;
      hero.peals = pulses;
    }
    hero.play(clip, dur);
    armFragment(g.s, p.act);
  }
  // Commit the price and the effect on the same frame. A roll during
  // wind-up is free. Re-check life in case a hit arrived before the toll.
  fire(a) {
    const g = this.g, { p, st } = g, { id, mod } = a;
    const why = g.can(id);
    if (why) {
      a.cancelled = true;
      g.ui.deny(id, why);
      return;
    }
    a.debt = st.myth.debt && p.um >= 99;
    g.pay(id);
    p.cds[id] = g.cdOf(id);
    g.onSkill(id);
    const count = id === 'fissure' ? this.count : id === 'whirl' || id === 'leap' ? 1 : 0;
    const red = id === 'leap' ? 0 : Math.min(this.red, count);
    this.red -= red;
    this.earned -= count - red;
    const target = within(p, a.target) ? a.target : this.target(id === 'fissure');
    const aim = target ? point(target) : along(p, g.hero.face, 3);
    const ar = Math.sqrt(1 + st.area);
    const hit = { src: id, gem: a.gem, debt: a.debt };
    switch (id) {
      case 'fissure': {
        const r = 3.6 * ar * (mod === 'knell' ? 1.4 : 1), power = count * PENITENT.fissure.mult;
        a.impact = aim;
        a.radius = r;
        const strike = mult => this.area(aim, r, mult, { ...hit, stun: mod === 'knell' ? .7 : 0 },
          mod === 'solace' ? target : null);
        strike(power);
        if (count === SOUL_LIMIT) this.after(.38, () => strike(power * (st.secondKnell ? 1.25 : 1)));
        if (mod === 'ashes') {
          this.view.pyre(aim, r);
          for (let i = 1; i <= 3; i++) this.after(i, () =>
            this.area(aim, r, .45 * count, { ...hit, dot: 1, proc: 1 }));
        }
        this.verse(aim, r, power, hit);
        break;
      }
      case 'whirl':
        a.impact = aim;
        a.radius = this.shade(aim, mod, hit, target);
        break;
      case 'leap': {
        const heal = mod === 'mercy' && p.hp < st.life / 2 ? .35 : .2;
        g.onLand();
        g.heal(st.life * heal);
        if (mod === 'refuge') p.inv = Math.max(p.inv, .8);
        if (mod === 'pilgrim') restoreDodge(st, p);
        a.radius = 3.5 * ar;
        this.area(point(p), a.radius, PENITENT.leap.mult * (mod === 'pilgrim' ? 2 : 1), { ...hit, knock: 10 });
        break;
      }
      case 'chain':
        a.impact = aim;
        a.radius = 1.5;
        this.view.accuse(aim);
        if (g.hit(target, PENITENT.chain.mult, { ...hit, knock: 0 })) {
          g.onCaught(target, mod);
          this.curse = { foe: target, mod, until: g.time + 8, debt: a.debt, gem: a.gem };
        }
        break;
      case 'roar':
        p.hp -= TITHE * st.life;
        this.red++;
        if (this.count === SOUL_LIMIT) this.beats = 0;
        p.roar = roarTime(st);
        p.roarMod = mod;
        p.um = Math.min(100, p.um + roarGain(st));
        this.view.tithe();
        if (mod === 'dispense') p.cds.whirl = p.cds.fissure = p.cds.chain = 0;
        if (mod === 'martyrs') {
          a.radius = 4.2 * ar;
          this.area(point(p), a.radius, 2.6, hit, null, e => g.bleed(e));
        }
        if (st.myth.soloist && target) this.shade(aim, null, { src: 'whirl', proc: 1, credit: 'soloist' });
        break;
      case 'night':
        a.radius = 6.1 * ar * (mod === 'requiem' ? 1.25 : 1);
        this.peal(a);
        break;
    }
    if (count) this.spent(count, target);
    g.onFire(a);
  }
  move(a) {
    if (a.id === 'night') {
      if (a.fired && !a.cancelled) this.peal(a);
      return 0;
    }
    return a.id === 'whirl' && this.g.worn('storm', 2) ? 1 : .4;
  }
  // Pulses belong to the action itself. A dodge cancels the remaining
  // ones even if an earlier pulse still has an equipment echo in flight.
  peal(a) {
    while (a.rang < a.pulses && a.t + 1e-9 >= (a.rang + .5) * a.interval) {
      a.rang++;
      const at = point(this.g.p), silence = a.mod === 'silence', power = PENITENT.night.mult;
      const hit = { src: 'night', gem: a.gem, debt: a.debt, stun: silence ? .8 : 0, guard: silence ? 2 : 1 };
      if (this.area(at, a.radius, power, hit)) this.earn();
      if (this.g.worn('vigil', 4)) this.after(.23, () =>
        this.area(at, a.radius, power * .5, { src: 'night', proc: 1, debt: a.debt }));
    }
  }
  // Shades have no collision, aggro, pathfinding or AI tick. One timed
  // strike per apparition, independent of the number of creatures present.
  shade(at, mod, hit, target) {
    const g = this.g, twins = mod === 'twins', iron = mod === 'bier';
    const r = 2.85 * Math.sqrt(1 + g.st.area) * (g.st.myth.grasp ? 1.6 : 1);
    const power = PENITENT.whirl.mult * (twins ? .7 : 1);
    const tongue = !!g.st.myth.daybreak;
    let paid = false;
    const call = (where, second) => {
      this.view.shade(where, r, second);
      this.after(.34, () => {
        this.area(where, r, power, { ...hit, guard: iron ? 6 : 2, stun: iron ? 1.2 : 0 }, null, e => {
          if (mod !== 'widows') return;
          g.bleed(e);
          if (!paid) g.p.um = Math.min(100, g.p.um + 12);
          paid = true;
        });
        if (tongue) this.after(.2, () => this.area(where, r + 1.7, 1.4,
          { src: 'whirl', credit: 'daybreak', proc: 1, debt: hit.debt }));
        if (!second) this.verse(where, r, power, hit);
      });
    };
    call(at, false);
    if (twins) this.after(.41, () => call(point(within(g.p, target) ? target : this.target() || at), true));
    return r;
  }
  verse(at, radius, power, hit) {
    const gem = hit.gem;
    if (gem?.id !== 'verse' || gem.fired) return;
    gem.fired = true;
    const centre = gem.eclipse ? point(this.g.p) : at;
    this.after(.45, () => this.area(centre, radius, power * (gem.eclipse ? .85 : .65),
      { src: hit.src, proc: 1, credit: 'verse', debt: hit.debt }));
  }
  spent(n, target) {
    const g = this.g, log = g.report?.starLog;
    if (log) log.observed.souls = (log.observed.souls || 0) + n;
    if (!g.st.fourth) return;
    const last = this.last || { sw: 1, mult: 1 };
    if (log) log.row('dK').voices += n;
    for (let i = 0; i < n; i++) this.after(.16 + .17 * i, () => {
      const e = [target, last.foe].find(f => within(g.p, f)) || this.target();
      this.view.voice(e, i);
      if (e) g.hit(e, last.mult, { sw: last.sw, charged: last.charged, knock: 1, proc: 1, credit: 'fourth' });
    });
  }
  area(at, r, power, hit, focus, each) {
    const g = this.g;
    if (!hit.dot) {
      this.view.ring(hit.src, at, r, hit.proc);
      this.scenery(g, at.x, at.z, r);
    }
    let landed = false;
    g.near(at.x, at.z, r, e => {
      if (!g.hit(e, e === focus ? power * 1.5 : power, { knock: 1.2, launch: at, ...hit })) return;
      landed = true;
      each?.(e);
    });
    return landed;
  }
  after(delay, fn) {
    // Keep the advertised spacing even when one frame crosses a shade's
    // swing, departure and fragment echo. Equal times keep insertion order.
    const due = (this.resolving ?? this.g.time) + delay;
    let i = this.pending.length;
    while (i && this.pending[i-1].due > due) i--;
    this.pending.splice(i, 0, { due, fn });
  }
  verdict(e) {
    const at = point(e);
    this.after(.3, () => this.area(at, 2.4, 2, { proc: 1, credit: 'verdict' }));
  }
  update() {
    const g = this.g;
    if (g.p.dead) return;
    if (!this.witness) this.curse = null;
    while (!g.p.dead && this.pending.length && this.pending[0].due <= g.time + 1e-9) {
      const { due, fn } = this.pending.shift();
      this.resolving = due;
      fn();
      this.resolving = null;
    }
    this.view.mark(this.witness);
    this.sync();
  }
}
