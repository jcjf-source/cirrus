// Bow combat. A pin exists from release, so a quick Recall can be buffered
// before the point reaches the floor. The destination is fixed at the call.
import { HuntMastery } from './hunt_mastery.js';
import { huntPath, huntRank, HUNT, techniqueOf } from './hunting_skills.js';
import { advance, along, bearing, between, capacity, crosses, flight, freshContact, gap, landing, point, quarry } from './arrow_paths.js';
import { Chains } from './chain_combat.js';
import { anchored, HOOK, orbit, smooth, SWEEP_RADIUS, SWEEP_TIME, tether } from './chain_rules.js';
import { castOfHawks, companion, lostFalcon, splitShot, steerBird } from './hunting_birds.js';
import { royalCast, tightenCage } from './royal_chains.js';
import { armFragment } from './fragments.js';
import { recallScale, roarGain, roarTime } from './skill_rules.js';
import { loadHuntSounds, sfx } from './audio.js';

const JADE = 0x67ffd4, GOLD = 0xffce6d, PLUME = [0xc4fff4, JADE, 0xffe5a4];
const tempo = { fissure: [.34, .33], whirl: [.48, .43], leap: [.36, .09], chain: [.47, .46], roar: [.82, .72], night: [.66, .46] };
const WIRE_TRAVEL = .18, WIRE_WIDTH = .52;
const TAU = Math.PI * 2;
const slide = (from, to, f) => from + (to - from) * f;
const sideStep = (i, yaw) => Math.hypot(i.mx, i.my) > .2 ? Math.atan2(i.mx, i.my) : yaw + Math.PI / 2;

export class Falconry {
  constructor(g, view, { swingTargets, strikeScenery }) {
    this.g = g;
    this.view = view;
    this.targets = swingTargets;
    this.strikeScenery = strikeScenery;
    this.chains = new Chains(this);
    loadHuntSounds();
    this.clear();
  }
  syncPath() {
    const { s } = this.g, id = huntPath(s);
    const rank = huntRank(s, id);
    if (this.mastery?.path !== id || this.mastery.rank > rank || this.mastery.gear.changed()) this.mastery = new HuntMastery(this);
    else this.mastery.rank = rank;
  }
  clear() {
    this.mastery = new HuntMastery(this);
    this.flights = [];
    this.pins = [];
    this.feather = this.wire = this.crown = this.ghost = null;
    this.chains.clear();
    this.view.clear();
  }
  get count() { return this.pins.length; }
  get callable() { return this.pins.some(pin => !pin.locked); }
  get home() { return this.feather || this.g.p; }
  start(id, speed, debt) {
    const g = this.g, { p, hero: h } = g, basic = id === 'attack';
    // Touch targeting may turn towards a nearby foe. Lock the point the
    // player actually saw ringed before that turn or any payment.
    this.syncPath();
    const mod = g.s.mods[id];
    // Only a cast that paid a crown’s price can trigger its reward.
    const { splitSky, lastFlight, turnstile, goldenHour, kingsToll, loneArrow } = g.st;
    const hook = id === 'leap' && mod === 'grapnel' ? this.chains.hook : null;
    if (id === 'leap' && mod === 'grapnel' && !hook) return;
    const aim = quarry(g, this.targets(g)), { target, yaw } = aim;
    if (basic && target?.broke > 0 && gap(p, target) <= target.r + 3.7) {
      h.face = yaw;
      return g.execute(target);
    }
    const n = p.comboT > 0 ? p.combo : 0;
    const [duration, at] = basic ? (n === 2 ? [.57, .53] : [.46, .48]) : tempo[id];
    const dur = id === 'leap' ? duration : duration / speed;
    h.tumble = h.spin = 0;
    if (id !== 'fissure') h.face = yaw;
    p.tgt = target;
    const a = p.act = { id, bow: true, n: basic ? n : 0, t: 0, dur, at, yaw, aim, debt, fired: false,
      mod, splitSky, lastFlight, turnstile, goldenHour, kingsToll, loneArrow, mastery: this.mastery, technique: techniqueOf(g.s,id) };
    if (basic) {
      p.combo = (n + 1) % 3;
      p.comboT = dur + .74 + (g.st.combo || 0);
    } else {
      g.pay(id);
      if (id === 'leap' && a.mod === 'twice') p.leaps--;
      else p.cds[id] = g.cdOf(id);
      armFragment(g.s, a);
      g.onSkill(id);
    }
    if (id === 'leap') {
      a.origin = point(p);
      if (hook) this.chains.startGrapnel(a, hook);
      else a.exit = along(p, sideStep(g.in, yaw), 5);
      p.mx = p.mz = p.vx = p.vz = 0;
      p.inv = Math.max(p.inv, .24);
      g.fx.dashAway(p.x, p.z, bearing(p, a.exit));
      if (g.st.falseHome) {
        this.feather = { ...a.origin, until: g.time + 2 };
        g.fx.ring(p.x, p.z, .8, GOLD, .42);
      }
    }
    if (id === 'fissure') {
      a.gate = this.mastery.gear.gate(aim.aim);
      if (a.gate) g.fx.ring(a.gate.x, a.gate.z, 3.5 * Math.sqrt(1 + g.st.area), GOLD, dur * at);
    }
    h.drawBow(a);
  }
  // Track the pointer or current quarry through the draw. Never steer a
  // released arrow, even on a touch screen with automatic targeting.
  aim(a) {
    const g = this.g;
    if (a.id === 'leap' || a.id === 'fissure' || a.fired) return;
    a.aim = quarry(g, this.targets(g));
    a.yaw = g.hero.face = a.aim.yaw;
    g.p.tgt = a.aim.target;
  }
  move(a, f) {
    const g = this.g, p = g.p;
    if (a.id === 'leap') {
      const t = smooth(Math.min(1, f / .94));
      if (a.hook) this.chains.grapnel(a, t);
      else {
        p.x = slide(a.origin.x, a.exit.x, t);
        p.z = slide(a.origin.z, a.exit.z, t);
        g.world.clampPos(p, .5);
      }
      if (f >= .94 && !a.landed) {
        a.landed = true;
        g.onLand();
        g.fx.ring(p.x, p.z, 1.45, JADE, .26);
        if (a.hook) this.echo({ from: a.origin, to: point(p), width: .76, mult: HUNT.leap.mult,
          hitInfo: { src: 'leap', gem: a.gem, debt: a.debt } });
        if (a.lastFlight) for (const pin of this.pins) {
          if (pin.type !== 'normal') continue;
          this.flights.push(flight(pin, p, { mult: .9, width: .38, returning: true, spectral: true,
            delay: Math.max(0, pin.ready - g.time), hitInfo: { src: 'leap', credit: 'lastFlight', proc: true, knock: 0, debt: a.debt } }));
        }
        if (a.mod === 'parting')
          this.shoot(p, bearing(p, a.aim.aim), gap(p, a.aim.aim) + 3, HUNT.leap.mult * .7, { src: 'leap', gem: a.gem, debt: a.debt });
      }
      return 0;
    }
    if (a.id === 'roar' || a.id === 'night') return a.fired ? .52 : 0;
    if (a.id === 'whirl' && g.worn('storm', 2)) return 1;
    return a.id === 'attack' ? .64 : a.id === 'fissure' ? .9 : .46;
  }
  // Only ordinary arrows compete for the quiver. A crown and one mythic
  // ghost can coexist with it. Retiring a point does not cancel its shot.
  plant(end, type = 'normal', delay = 0) {
    const g = this.g, pin = { ...point(end), type, mastery: this.mastery, ready: g.time + delay };
    if (type === 'normal') {
      tether(pin, this.home);
      const ordinary = this.pins.filter(q => q.type === 'normal');
      if (ordinary.length >= capacity(g.st)) this.remove(ordinary[0]);
    }
    if (type === 'ghost' && this.ghost) this.remove(this.ghost);
    this.pins.push(pin);
    if (type === 'ghost') this.ghost = pin;
    return pin;
  }
  remove(pin) {
    const n = this.pins.indexOf(pin);
    if (n >= 0) this.pins.splice(n, 1);
    if (pin === this.ghost) this.ghost = null;
    if (pin === this.wire?.a || pin === this.wire?.b) this.wire = null;
  }
  shoot(origin, yaw, length, mult, hit, plant = true) {
    const end = landing(this.g.world, origin, yaw, Math.min(15, length));
    const shot = flight(origin, end, { mult, hitInfo: hit, speed: hit.heavy ? 51 : 39, width: hit.width || .34 });
    if (plant) shot.pin = this.plant(end, 'normal', shot.duration);
    this.flights.push(shot);
    return shot;
  }
  rayBurst(n, power, src, credit) {
    const g = this.g;
    for (let i = 0; i < n; i++)
      this.shoot(g.p, g.hero.face + i * TAU / n, 11, power, { src, proc: true, credit }, false);
  }
  verdict(target) {
    const at = point(target);
    this.flights.push(flight(at, at, { time: .3, mult: 0, falling: true, verdict: true }));
    this.g.fx.nightfall(at.x, at.z, 2.4, .3, false);
  }
  fire(a) {
    const g = this.g, { p, s, st } = g, { id, yaw, aim } = a;
    const first = this.flights.length;
    const mod = a.mod, hit = { src: id, gem: a.gem, debt: a.debt, credit: a.technique || undefined };
    if (id === 'attack') {
      const third = a.n === 2, power = third ? 1.75 + (a.pw || 0) * 1.15 : 1;
      const crit = !!(p.sure || a.gleam), motion = p.sure && p.sureFrom === 'motion' && !a.gleam;
      p.sure = false;
      if (third && g.report?.result === 'live') {
        g.report.slams++;
        if (a.gleam) g.report.gleams++;
      }
      const precision = a.mastery === this.mastery && huntRank(s, 'marksman'), full = third && a.pw === 1 && precision >= 2;
      const shot = this.shoot(p, yaw, aim.range, power * (st.quiver ? .8 : 1) * (full ? 1.25 : 1), {
        sw: third ? 1.75 : 1, crit, motion, charged: a.pw === 1, heavy: third, knock: third ? 4 : 1.7,
        guard: full ? 2 : 1, precision,
      });
      if (p.goldenHour && a.goldenHour && p.roar > 0) {
        this.flights.push(flight(p, shot.to, { mult: .85, width: .38, delay: .11, spectral: true,
          hitInfo: { credit: 'goldenHour', proc: true, knock: 0 } }));
      }
      shot.gain = 0;
      shot.mastery = a.mastery;
      shot.perfectMark = !!a.gleam;
      if (a.mastery === this.mastery) {
        shot.closeSight = this.mastery.gear.close;
        if (third && shot.closeSight) shot.snapPower = 2.9 * (st.quiver ? .8 : 1) * (precision >= 2 ? 1.25 : 1) * .8;
        if (third) splitShot(this, a);
        if (this.mastery.gear.summons(third)) companion(this, a);
      }
      sfx('bow', a.n);
      sfx('iron', third ? 1 : 0);
    } else if (id === 'fissure') {
      this.recall(a);
    } else if (id === 'whirl' && mod === 'lostfalcon') {
      lostFalcon(this, a, hit);
      sfx('bow', 4);
    } else if (id === 'whirl') {
      const net = mod === 'dragnet' ? {} : null;
      const n = mod === 'flock' ? 2 : 1, step = net ? .43 : mod === 'pinion' ? .055 : mod === 'flock' ? .22 : .29;
      for (let i = -n; i <= n; i++) {
        const shot = this.shoot(p, yaw + step * i, Math.max(7, aim.range), HUNT.whirl.mult * (n === 2 ? .75 : 1),
          { ...hit, guard: mod === 'repel' ? 2 : 1, knock: mod === 'repel' ? 12 : 2.2, width: st.myth.grasp ? .64 : .4 },
          Math.abs(i) <= 1);
        if (net) {
          net[i < 0 ? 'left' : i > 0 ? 'right' : 'mid'] = shot.pin;
          shot.pin.net = net;
        }
      }
      sfx('bow', 4);
      sfx('iron', 1);
    } else if (id === 'leap') {
      if (a.mastery === this.mastery) this.mastery.step(a.origin);
      if (a.hook) sfx('iron', 5);
      else {
        this.shoot(a.origin, yaw, aim.range, HUNT.leap.mult, hit);
        sfx('bow', 5);
      }
    } else if (id === 'chain') {
      this.setWire(a, mod);
      sfx('bow', 6);
    } else if (id === 'roar') {
      p.goldenHour = !!a.goldenHour;
      p.roar = roarTime({ ...st, goldenHour: a.goldenHour });
      p.roarMod = mod;
      p.um = Math.min(100, p.um + roarGain(st));
      const hook = mod === 'harpoon';
      const shot = this.shoot(p, yaw, 15, HUNT.roar.mult, { ...hit, width: hook ? .93 : .73, dread: mod === 'dread',
        heavy: true, guard: 3.5, knock: hook ? 0 : 6, hook });
      if (hook) {
        shot.pin.hook = true;
        shot.pin.debt = a.debt;
        shot.pin.reelAt = shot.pin.ready + .16;
        g.hero.flinch?.(Math.sin(yaw), Math.cos(yaw), .68);
        g.shake(.13);
        sfx('iron', 1);
      }
      g.fx.ring(p.x, p.z, 1.45, GOLD, .33);
      if (st.myth.soloist) this.rayBurst(6, 1.6, 'fissure', 'soloist');
      sfx('bow', 2);
    } else if (id === 'night') {
      royalCast(this, a, mod);
      sfx('bow', 7);
    }
    if (id === 'whirl' && a.splitSky) for (const side of [-1, 1]) {
      const start = g.world.clampPos(along(p, yaw + side * Math.PI / 2, 1.8), .1, false);
      const to = landing(g.world, start, bearing(start, aim.aim), Math.min(17, gap(start, aim.aim) + 3));
      this.flights.push(flight(start, to, { mult: .95, width: .34, delay: .13, spectral: true,
        hitInfo: { src: 'whirl', credit: 'splitSky', proc: true, knock: 0, debt: a.debt } }));
    }
    // Newly planted pins still belong to the discipline that started the cast.
    for (let i = first; i < this.flights.length; i++) {
      const pin = this.flights[i].pin;
      if (pin) pin.mastery = a.mastery;
    }
    // The Guest and the Lamplighter take a snapshot at release. Never keep
    // a live projectile, creature or set of contacts on a later reflection.
    if (g.boss?.who === 'guest' || g.boss?.L?.echo) {
      const paths = a.hook ? [{ from: a.origin, to: a.exit, width: .76 }] :
        id === 'chain' ? [{ from: this.wire.a, to: this.wire.b, width: WIRE_WIDTH }] :
        this.flights.slice(first).filter(f => f.mult && !f.hitInfo?.proc);
      a.paths = paths.flatMap(f => f.via ? [
        { from: point(f.from), to: point(f.via), width: f.width },
        { from: point(f.via), to: point(f.to), width: f.width },
      ] : [{ from: point(f.from), to: point(f.to), width: f.width }]);
      if (id === 'night') a.impact = { ...this.crown.at };
    }
    g.onFire(a);
  }
  wireEnds({ aim, yaw }, mod, short = this.g.st.turnstile) {
    const g = this.g;
    const half = (mod === 'net' ? 4.8 : 3.2) * (short ? .5 : 1) * Math.sqrt(1 + g.st.area);
    return [-1, 1].map(side => g.world.clampPos(along(aim, yaw + side * Math.PI / 2, half), .16, false));
  }
  // The Severance hint previews this cast without acquiring a lock or
  // planting either pin. Allow the wire to arrive before the wound closes.
  get wireTime() {
    const [duration, at] = tempo.chain, { st, p } = this.g;
    return duration * at / ((1 + st.aspd) * (p.roar > 0 ? 1.2 : 1)) + WIRE_TRAVEL;
  }
  canSnare(test) {
    const g = this.g;
    const [a,b] = this.wireEnds(quarry(g, this.targets(g)), g.s.mods.chain);
    return g.foes.some(e => test(e) && crosses(a, b, e, WIRE_WIDTH + e.r));
  }
  setWire(a, mod) {
    const g = this.g, ready = g.time + WIRE_TRAVEL;
    const ends = this.wireEnds(a.aim, mod, !!a.turnstile).map(q => {
      const bolt = flight(g.p, q, { time: WIRE_TRAVEL, mult: 0 });
      this.flights.push(bolt);
      return bolt.pin = this.plant(q, 'normal', bolt.duration);
    });
    this.wire = { a: ends[0], b: ends[1], ready, until: ready + (mod === 'net' ? 6 : 4),
      turnstile: a.turnstile, hit: new Set(), gem: a.gem, debt: a.debt, mod };
  }
  spring(wire, second = false) {
    const { a, b, hit, mod, debt, gem } = wire, g = this.g;
    if (!wire.armed) {
      wire.armed = true;
      this.scenery(a, b, .36);
    }
    const centre = between(a, b, .5);
    g.near(centre.x, centre.z, gap(a, b) * .5 + WIRE_WIDTH, e => {
      if (e.immune || e.born > .2 || (!second && hit.has(e)) || !crosses(a, b, e, WIRE_WIDTH + e.r)) return;
      hit.add(e);
      const hanging = mod === 'gallows', resist = hanging && anchored(e);
      const dealt = g.hit(e, HUNT.chain.mult * (wire.turnstile ? 2 : 1) * (second ? .65 : 1), {
        src: 'chain', stun: resist ? 0 : 1.12, guard: resist ? 3.3 : 1.65, arrow: true, knock: 0, debt, gem,
        credit: hanging ? mod : undefined, chainGuard: resist,
      });
      if (!dealt || e.dead) return;
      g.onCaught(e, mod);
      if (mod === 'cut') g.bleed(e);
      if (hanging) this.chains.hang(e, wire);
      g.fx.sparks(e.x, .6, e.z, 5, PLUME, 7);
    });
  }
  rain(crown) {
    const g = this.g, { at, r, debt, mod } = crown;
    if (mod === 'ring') g.near(at.x, at.z, r + 3, e => {
      if (e.kind === 'boss' || e.elite || e.immune || e.enter || e.st === 'charge') return;
      Object.assign(e, between(e, at, .62));
      g.world.clampPos(e, e.r);
    });
    const land = scale => {
      g.fx.ring(at.x, at.z, r, GOLD, .4);
      this.strikeScenery(g, at.x, at.z, r);
      g.near(at.x, at.z, r, e => g.hit(e, HUNT.night.mult * scale, {
        src: 'night', arrow: true, knock: mod === 'maiden' ? 0 : 1, debt,
        credit: mod === 'maiden' || mod === 'greathunt' ? mod : undefined,
      }));
      g.shake(.28);
    };
    land(1);
    crown.landed = true;
    if (crown.toll) {
      g.fx.ring(at.x, at.z, r * .5, GOLD, 1);
      for (let i = 0; i < 7; i++) {
        const end = i ? along(at, i * TAU / 6, .4 * r) : at;
        this.flights.push(flight(end, end, { time: .35, delay: .65, falling: true, mult: 0 }));
      }
    }
    if (g.worn('vigil', 4)) crown.second = g.time + .54;
  }
  recall(a, onlyRoyal = false) {
    const gate = !onlyRoyal && a.mastery === this.mastery && a.gate && this.mastery.gear.gate(a.gate);
    const g = this.g, home = gate || point(this.home), mod = a.id === 'fissure' ? a.mod : g.s.mods.fissure;
    if (!onlyRoyal && this.wire?.mod === 'bells' && this.wire.ready <= g.time) this.spring(this.wire, true);
    const call = { mod, mastery: a.mastery, counts: new Map(), pulled: new Map(), swept: new Set() };
    const count = this.pins.filter(pin => pin.type === 'normal').length;
    const scale = recallScale(a.loneArrow, count);
    let extra = Math.max(0, count - 3);
    if (!onlyRoyal) {
      g.report?.starLog?.recall(count, !!this.feather, g.st);
      if (a.mastery === this.mastery) {
        this.mastery.recall(home, count, a.debt, !!gate);
        if (count >= 3) castOfHawks(this, home);
      }
      for (const { net } of this.pins) {
        if (!net || net.cast || !this.pins.includes(net.left) || !this.pins.includes(net.right)) continue;
        net.cast = this.chains.dragnet(net.left, net.right, home, call);
      }
    }
    for (const pin of [...this.pins]) {
      const royal = pin.type === 'royal';
      if (pin.locked || (onlyRoyal && !royal)) continue;
      // Deep Quiver saves the oldest pins. The three most recent
      // would have survived without it.
      const saved = pin.type === 'normal' && extra > 0;
      if (saved) extra--;
      this.remove(pin);
      const delay = Math.max(0, pin.ready - g.time);
      const storm = pin.mod === 'greathunt', cage = pin.mod === 'maiden', ghost = pin.type === 'ghost';
      const sweep = mod === 'reaper' && !royal && !ghost;
      const shot = flight(pin, home, { speed: 43, delay, returning: true, mastery: onlyRoyal ? pin.mastery : a.mastery, call, hook: pin.hook, net: pin.net?.cast,
        ghost, royal, storm, order: pin.order, mult: storm ? .32 : royal ? .95 : HUNT.fissure.mult * (ghost ? 1 : scale), width: pin.hook ? .93 : .48,
        hitInfo: { src: royal ? 'night' : 'fissure', gem: a.gem, debt: royal ? pin.debt : a.debt, knock: 0,
          saved, feather: !!this.feather, credit: ghost ? 'daybreak' : storm || cage ? pin.mod : sweep ? mod : undefined } });
      if (sweep) {
        const radius = SWEEP_RADIUS * Math.sqrt(1 + g.st.area);
        const length = gap(pin, home);
        const approach = Math.abs(length - radius) / 43;
        shot.sweep = { radius, approach, yaw: bearing(home, pin), long: length > radius };
        shot.duration = approach + SWEEP_TIME + radius / 43;
      }
      this.flights.push(shot);
    }
    if (this.crown) this.crown.call = null;
    g.fx.ring(home.x, home.z, 1.15, JADE, .28);
    sfx('bow', 3);
    sfx('iron', !onlyRoyal && count && mod === 'reaper' ? 4 : 3);
  }
  harpoon(pin) {
    this.remove(pin);
    this.flights.push(flight(pin, this.home, { speed: 38, returning: true, mastery: pin.mastery, hook: true, width: .93, mult: HOOK,
      hitInfo: { src: 'roar', credit: 'harpoon', proc: true, knock: 0, debt: pin.debt } }));
    sfx('iron', 3);
  }
  scenery(from, to, radius) {
    const g = this.g, n = Math.max(1, Math.ceil(gap(from, to) / Math.max(.58, radius * 1.4)));
    for (let i = 1; i <= n; i++) {
      const pos = between(from, to, i / n);
      this.strikeScenery(g, pos.x, pos.z, radius);
    }
  }
  strike(shot, e) {
    const g = this.g, { st, p } = g, info = shot.hitInfo;
    const call = !shot.royal && !shot.ghost && shot.call;
    const n = call ? (call.counts.get(e) || 0) + 1 : 0;
    const far = info.precision && (shot.closeSight ? gap(shot.from, e) <= 5 : gap(shot.from, e) > 7);
    const mult = n > 1 && call.mod === 'quarry' ? 1.35 : far ? 1.3 : 1;
    // Shields and knockback follow the line of fire. The archer may have
    // moved since release, and a return usually approaches from behind.
    const impact = { ...info, arrow: true, launch: shot.from };
    if (shot.returning && !shot.spectral && anchored(e)) {
      impact.chainGuard = true;
      impact.guard = (shot.hook ? 3.5 : 1.8) * (shot.mastery === this.mastery && huntRank(g.s, 'gaoler') ? 1.5 : 1);
    }
    if (info.hook && !anchored(e)) impact.stun = .48;
    const snap = far && shot.snapPower && shot.mastery === this.mastery && this.mastery.gear.snap(shot);
    if (snap) Object.assign(impact, { charged:true, crit:true, guard:info.precision >= 2 ? 2 : 1 });
    const dealt = g.hit(e, (snap ? shot.snapPower : shot.mult) * mult, impact);
    if (!dealt) return;
    this.mastery.contact(shot, e, far);
    if (shot.returning && !shot.ghost && !shot.spectral) this.chains.reel(shot, e);
    if (shot.gain !== undefined && shot.gain < 5) {
      p.um = Math.min(100, p.um + (shot.gain++ ? 2.5 : 9) * (1 + st.gain));
    }
    if (info.dread && !e.dead) e.dreadUntil = g.time + 8;
    if (call) {
      call.counts.set(e, n);
      if (call.mod === 'plume' && !call.paid) {
        p.um = Math.min(100, p.um + 12);
        call.paid = true;
      }
      if (call.mod === 'barbs' && !e.dead) g.bleed(e);
      if (n === 3) this.chains.sentence(shot, e);
      if (n === 3 && st.myth.daybreak && !call.copied) {
        call.copied = true;
        this.plant(shot.from, 'ghost');
        g.fx.star(shot.from.x, 1, shot.from.z, 2, JADE);
      }
    }
  }
  contact(shot, old) {
    const g = this.g, to = shot.pos;
    const width = shot.width * Math.sqrt(1 + g.st.area);
    const mid = between(old, to, .5);
    g.near(mid.x, mid.z, gap(old, to) * .5 + width, e => {
      if (freshContact(shot, old, e, width)) this.strike(shot, e);
    });
    if (!shot.echo) this.scenery(old, to, Math.max(.41, width));
  }
  // Draw to the circle, sweep it, then retract along the original lane.
  // Resolve each piece separately even when one tick spans the whole cast.
  reap(shot, old, start) {
    const { approach, yaw, radius, long } = shot.sweep, home = shot.to;
    const finish = approach + SWEEP_TIME, end = Math.min(shot.age, shot.duration);
    const edge = along(home, yaw, radius);
    shot.pos = old;
    shot.spinning = false;
    if (start < approach) {
      shot.pos = between(shot.from, edge, Math.min(1, end / approach));
      if (long) this.contact(shot, old);
    }
    if (end >= approach && start < finish) {
      const a = Math.max(start, approach), b = Math.min(end, finish);
      const steps = Math.max(1, Math.ceil(32 * (b - a) / SWEEP_TIME));
      shot.spinning = true;
      for (let i = 1; i <= steps; i++) {
        const prev = shot.pos;
        shot.pos = orbit(home, yaw, radius, (a - approach + (b - a) * i / steps) / SWEEP_TIME);
        this.chains.sweep(shot, prev);
      }
    }
    if (end >= finish) {
      const prev = shot.pos;
      shot.spinning = false;
      shot.pos = between(edge, home, (end - finish) / (shot.duration - finish));
      this.contact(shot, prev);
    }
  }
  fly(shot, dt) {
    if (shot.outfit && shot.outfit !== this.mastery.gear) return false;
    const g = this.g, old = shot.pos, start = Math.max(0, shot.age);
    if (!advance(shot, dt)) return true;
    if (shot.onRelease) {
      shot.onRelease();
      shot.onRelease = null;
    }
    if (shot.bird) steerBird(shot, old, start, (f, prev) => this.contact(f, prev));
    else if (shot.sweep) this.reap(shot, old, start);
    else if (shot.mult > 0) this.contact(shot, old);
    const to = shot.pos;
    if (shot.t < 1) return true;
    if (shot.verdict) {
      g.fx.nightLand(to.x, to.z, 2.4, false);
      g.boom(to.x, to.z, 2.4, 2, { src: 'night', credit: 'verdict', knock: 5, stun: .3, arrow: true });
    }
    if (shot.pin && this.pins.includes(shot.pin)) g.fx.sparks(to.x, .17, to.z, 3, shot.falling ? [GOLD] : PLUME, 4);
    this.echo(shot);
    return false;
  }
  echo(shot) {
    const gem = shot.hitInfo?.gem;
    if (!shot.echo && !shot.royal && !shot.ghost && gem?.id === 'verse') {
      // A single cast can send multiple lines, just like a split Earthsplitter.
      // The shared token arms that cast only. Its copies carry no token.
      if (!gem.group) gem.group = shot.call || shot;
      if (gem.group === (shot.call || shot)) {
        gem.fired = true;
        const reverse = gem.eclipse;
        this.flights.push(flight(reverse ? shot.to : shot.from, reverse ? shot.from : shot.to, {
          mult: shot.mult * (reverse ? .85 : .65), delay: .18, width: shot.width, echo: true,
          hitInfo: { src: shot.hitInfo.src, proc: true, credit: 'verse', debt: shot.hitInfo.debt },
        }));
      }
    }
  }
  update(dt) {
    const g = this.g, { p, time, st } = g;
    if (p.dead || g.bossDead || g.leaving) {
      if (this.pins.length || this.flights.length || this.crown || this.feather ||
        this.chains.hung.size || this.chains.pulls.size || this.chains.nets.length ||
        this.mastery.gear.busy || this.mastery.slam || this.mastery.mark || this.mastery.nest || this.mastery.links || this.mastery.plumes) this.clear();
      return;
    }
    if (this.feather && (!st.falseHome || time >= this.feather.until)) this.feather = null;
    const calling = p.act?.id === 'fissure' && !p.act.fired;
    let n = 0;
    for (let i = this.pins.length - 1; i >= 0; i--) {
      const q = this.pins[i];
      if (gap(p, q) > 28 || (q.type === 'normal' && ++n > capacity(st))) this.remove(q);
      else if (q.hook && q.reelAt <= time && !calling) this.harpoon(q);
    }
    const wire = this.wire;
    if (wire && time >= wire.until) this.wire = null;
    else if (wire && time >= wire.ready) this.spring(wire);
    const crown = this.crown;
    if (crown) {
      if (!crown.landed && time >= crown.lands) this.rain(crown);
      if (crown.toll && time >= crown.toll) {
        crown.toll = null;
        const { at, r, debt } = crown;
        g.fx.ring(at.x, at.z, r * .5, GOLD, .46);
        g.near(at.x, at.z, r * .5, e => g.hit(e, 4.5, {
          src: 'night', arrow: true, knock: 2, guard: 3, proc: true, debt, credit: 'kingsToll',
        }));
        g.shake(.28);
      }
      if (crown.landed && crown.crush) tightenCage(this, crown);
      if (crown.second && time >= crown.second) {
        crown.second = null;
        g.fx.ring(crown.at.x, crown.at.z, crown.r, GOLD, .36);
        g.near(crown.at.x, crown.at.z, crown.r, e => g.hit(e, HUNT.night.mult * .5, { src: 'night', arrow: true, knock: 1, proc: true, debt: crown.debt }));
      }
      // Once a manual Recall has been paid for, let its release win the
      // race. A dodge that interrupts the cast still gets the automatic call.
      if (crown.call && time >= crown.call && !calling) this.recall({}, true);
      if (crown.landed && !crown.second && !crown.call && !crown.toll && !crown.crush) this.crown = null;
    }
    this.mastery.update();
    this.chains.update();
    // Do not update echoes in the same frame their parent arrived.
    const previous = this.flights;
    this.flights = [];
    for (const shot of previous) if (this.fly(shot, dt)) this.flights.push(shot);
    this.view.draw(this);
  }
}
