// What mythics, sets, keystones, affixes, third modifiers and omens do. Combat, ai and loot call in through single lines:
// dealt, onHit, onSlay, taken, slip, onHurt, cheat, onDodge, onSkill, onFire, onLand, onCaught, onNight.
import { T, TAU, rand, pick } from './gfx.js';
import { DROP, FLAME, SPARK } from './fx.js';
import { ARC, BRILLIANT, CUT } from './fxkit.js';
import { sfx } from './audio.js';
import { arenaBuffs } from './arena_combat.js';
import { syncWarning } from './attack_shapes.js';
import { pulses } from './combat_timing.js';
import * as D from './data.js';
import { actionSlot, BLOOD_COST, dodgeRate, flaskFactor, nightPower, passiveFactor, skillCooldown, skillCost } from './skill_rules.js';
import { bleedPower, drinkStars, extendRoar, lowLife, payToll, restoreDodge, severBleed, shortenSkills, starFactor, sureSwing } from './star_combat.js';
import { INK, VIOLET, LILAC } from './fxskills.js';
import { signatureDamage, signatureHit, signatureKill, signatureFire, signatureLand, signatureBuffs } from './signature_powers.js';

// what the four sets add to a skill they change, so that a set shows before the numbers do
const OATH = new T.Color(2.4, 0.8, 3.8);
const EMBER = [0xffa855, 0xffd98a, 0xff7a3a],
  STORM = [0x76e5fd, 0xe6fbff, 0x9a8bff],
  MOON = [0xbd87ff, 0xf0e0ff, 0x5a35d0],
  GILT = [0xffe9a0, 0xffffff, 0xffc861];

export const Powers = (Base) =>
  class extends Base {
    begin() {
      this.pw = { hunger: 0, near: 0, ward: 0, still: 0, zones: [], zoneT: 0, dodged: -9, moonA: 0, moonHit: new Map(), ash: 3 };
      super.begin();
    }
    // short-lived gifts and omens bend the sheet; everything permanent is in D.statsOf
    stats() {
      const s = super.stats(),
        w = this.pw;
      if (w && !s.myth.oath) w.oath = 0;
      if (this.omen('thin')) s.gain = (1 + s.gain) * 0.7 - 1;
      if (w?.gift?.id === 'quick') {
        s.aspd += 0.3;
        s.ms += 0.3;
      }
      if (w?.rush) s.ms += s.rush;
      if (this.report?.engaged) this.report.starLog?.wear(this.s.talents);
      return s;
    }
    worn(id, n) {
      return this.st.sets[id] >= n;
    }

    /* ---------- paying for skills ---------- */
    costOf(id) {
      return skillCost(this.st, actionSlot(this, id));
    }
    cdOf(id) {
      return skillCooldown(this.st, actionSlot(this, id));
    }
    canPay(id) {
      const c = this.costOf(id);
      return !c || (this.st.blood ? this.p.hp > c * BLOOD_COST * this.st.life + 1 : this.p.um >= c);
    }
    pay(id, dt = 1) {
      const c = this.costOf(id) * dt,
        p = this.p;
      if (!c) return;
      const hp = p.hp, night = p.cds.night || 0;
      const paid = this.st.blood ? Math.min(c, Math.max(0, p.hp - 1) / (BLOOD_COST * this.st.life)) : Math.min(c, p.um);
      if (this.st.blood) p.hp = Math.max(1, p.hp - paid * BLOOD_COST * this.st.life);
      else p.um -= paid;
      payToll(this.st, p, id, paid);
      this.report?.starLog?.paid(hp - p.hp, night - (p.cds.night || 0), id !== 'night' && night > 0 ? paid : 0);
    }
    spent() {
      return this.st.blood ? this.p.hp <= this.st.life * 0.04 : this.p.um <= 0;
    }
    dodgeRate() {
      return dodgeRate(this.st, this.omen('breath'));
    }
    flaskMul() {
      return flaskFactor(this.st) * (this.omen('dry') ? 0.5 : 1);
    }
    onDrink() {
      const roar = this.p.roar || 0;
      if (this.st.libation) this.bell.earn();
      if (drinkStars(this.st, this.p)) {
        this.fx.roar(this.p.x, this.p.z, 4);
        sfx('roar', 0.65);
      }
      this.report?.starLog?.drink(this.st.bottled ? this.p.roar - roar : null, roar);
    }

    /* ---------- dealing ---------- */
    dealt(e, o) {
      const s = this.st,
        w = this.pw,
        p = this.p,
        skill = D.SKILLS[o.src];
      let m = 1;
      if (s.bossd && (e.elite || e.kind === 'boss')) m += s.bossd;
      if (s.full && e.hp >= e.max * 0.95) m += s.full;
      if (s.afterd && this.time - w.dodged < 3) m += s.afterd;
      if (s.crowd) m += s.crowd * Math.min(6, w.near);
      if (s.duel && w.near === 1) m += s.duel;
      m *= passiveFactor(s, skill && o.src);
      m *= starFactor(s, p, w, e, o, this.time);
      if (s.myth.wager) m *= (this.labHits?.wager ?? rand)(0, 3);
      if (s.myth.hunger) m *= 1 + w.hunger * 0.04;
      if (w.still >= 1 && s.myth.still) m *= 1.35;
      if (s.myth.oath && w.oath > this.time) m *= 2;
      if (o.debt) m *= 1.8;
      if (e.bleed > 0 && this.worn('butcher', 2)) m *= 1.25;
      if (o.src === 'whirl' && p.act?.id === 'whirl' && p.act.mod === 'grind') m *= 1 + Math.min(0.75, p.act.t * 0.25);
      return m * signatureDamage(this, e, o);
    }
    onHit(e, d, crit, o) {
      if (e.leash > 0) this.bind(e, d);
      if (o.dot) return;
      const s = this.st,
        w = this.pw,
        p = this.p;
      if (crit && this.worn('vigil', 3) && p.cds.night > 0) p.cds.night -= 0.5;
      if (o.src === 'fissure' && this.worn('condemned', 3) && e.kind !== 'boss') {
        e.stun = Math.max(e.stun, e.elite ? 0.5 : 1);
        this.cancel(e);
      }
      if (o.proc) return;
      // Both the Tide and individual foes reach this point. Reflections
      // and echoes never heal the player or refresh a life-on-hit effect.
      const recovery = s.loh + (s.lifeline && lowLife(s, p) ? s.lifeline : 0)
        + (p.roar > 0 && p.roarMod === 'blood' ? d * 0.06 + 2 : 0)
        + (e.bleed > 0 && this.worn('butcher', 3) ? s.life * 0.005 : 0);
      if (recovery > 0) this.mend(recovery);
      // Only a landed hook can cash in a wound. Resolve its last pulse
      // after the hook, without using a fresh bleed applied by this hit.
      if (s.sever && o.src === 'chain' && e.hp > 0) {
        const pulse = severBleed(s, e);
        if (pulse) this.after(0, () => {
          if (e.dead) return;
          if (this.hit(e, pulse, { dot: 1, credit: 'severance' })) {
            this.fx.sparks(e.x, 1, e.z, 8, [0x8e1646, 0xff9dbb], 7);
          }
        });
      }
      if (s.bleedc && (this.labHits?.bleed() ?? Math.random()) < s.bleedc) this.bleed(e);
      if (!o.sw) return;
      signatureHit(this, e, d, o);
      if (s.myth.plague || (s.deepcut && o.sw > 1.5)) this.bleed(e);
      if (s.echo && (this.labHits?.echo() ?? Math.random()) < s.echo) {
        const power = o.sw * (o.arrow && s.quiver ? .8 : 1);
        this.after(.13, () => this.hit(e, power, { proc: 1, sw: o.sw, knock: 1, arrow: o.arrow, launch: o.launch }));
      }
      if (s.myth.applause)
        this.after(0.5, () => {
          if (e.dead) return;
          // the same cut again, by nobody
          this.fx.arc(e.x, 1.1, e.z, rand(TAU), e.r + 0.9, 2.2, o.side || 1, VIOLET, 0xfff0c4, { dur: 0.3, inner: 0.2, tilt: rand(-0.4, 0.4) });
          this.fx.sparks(e.x, 1.1, e.z, 5, GILT, 8);
          this.harm(e, d * 0.4, 'applause');
        });
      if (crit && s.myth.verdict && this.time > (w.verdict || 0)) {
        w.verdict = this.time + 1;
        if (this.quiver) this.quiver.verdict(e);
        else if (this.bell) this.bell.verdict(e);
        else this.skySword(e.x, e.z, 2.4, 2.4, 2, 0.3, { credit: 'verdict' });
      }
    }
    // damage already worked out, so nothing multiplies it a second time
    harm(e, d, credit) {
      if (e.dead || e.immune || e.born > 0.2) return;
      d = this.damageFoe(e, Math.max(1, Math.round(d)));
      if (!d) return;
      // Environmental and enemy-on-enemy damage carries no player credit.
      if (credit) this.report?.strike(this.s, e, d, false, credit);
      e.flash = Math.max(e.flash, 0.6);
      this.num(e, d, 'dot');
      this.alert(e);
      if (e.hp <= 0) this.slay(e);
    }
    bind(e, d) {
      for (const f of [...this.foes])
        if (f !== e && f.leash > 0 && !f.dead && Math.hypot(f.x - e.x, f.z - e.z) < 16) {
          this.harm(f, d * 0.4, 'link');
          this.fx.sparks(f.x, 1, f.z, 2, [LILAC], 5);
          this.fx.lance(e.x, e.z, Math.atan2(f.x - e.x, f.z - e.z), Math.hypot(f.x - e.x, f.z - e.z), 0.5, INK, LILAC, { dur: 0.22 });
        }
    }
    bleed(e) {
      if (e.dead) return;
      if (!(e.bleed > 0)) {
        // the cut that opens it goes one way, and so does what comes out
        const a = Math.atan2(e.x - this.p.x, e.z - this.p.z);
        const c = this.cam.position, cl = Math.hypot(c.x - e.x, c.z - e.z) || 1;
        for (let i = 0; i < 3; i++) this.fx.flash(CUT, e.x + (i - 1) * 0.3, 1.5 + (i - 1) * 0.35, e.z, -0.9, 1.15 - Math.abs(i - 1) * 0.2, 0.2, 0.3 + i * 0.05, 0x3a0418, 0xe39ab2);
        this.fx.scatter(DROP, e.x + ((c.x - e.x) / cl) * e.r, 1.5, e.z + ((c.z - e.z) / cl) * e.r, 10, [0x5a0a28, 0x8e1646, 0xe39ab2], 3, { dx: ((c.x - e.x) / cl) * 6, dz: ((c.z - e.z) / cl) * 6, up: 1.1, g: 11, drag: 0.8, s0: 0.26, s1: 0.6, l0: 0.45, l1: 0.8 });
        this.fx.scatter(DROP, e.x, 1.1, e.z, 12, [0x5a0a28, 0x8e1646, 0xe39ab2], 3, { dx: Math.sin(a) * 8, dz: Math.cos(a) * 8, up: 1.1, g: 11, drag: 0.8, s0: 0.24, s1: 0.55, l0: 0.45, l1: 0.8 });
        this.fx.spill(e.x + Math.sin(a) * (e.r + 0.9), e.z + Math.cos(a) * (e.r + 0.9), a, 0.6, 1.9, 0x5a0a28, 0xe39ab2, 2);
      }
      e.bleed = Math.max(e.bleed, 4);
    }
    bleedMul() {
      return bleedPower(this.st);
    }
    // Refund only the blow that killed this enemy, including a throw over the edge.
    onSlay(e, src) {
      const s = this.st,
        w = this.pw,
        p = this.p,
        m = this.s.mods;
      signatureKill(this);
      if (s.myth.hunger) w.hunger = Math.min(25, w.hunger + (e.horde ? 0.25 : 1));
      const roar = p.roar;
      extendRoar(s, p);
      const log = this.report?.starLog;
      if (log && p.roar > roar) log.row('wK').extended += p.roar - roar;
      if (s.rush) {
        const had = w.rush;
        w.rush = 3;
        if (!had) this.stats();
      }
      if (src === 'leap' && m.leap === 'hunt') p.cds.leap = 0;
      if (src === 'blink') restoreDodge(s, p);
      if ((this.quiver || this.bell ? src === 'whirl' : p.act?.id === 'whirl') && this.worn('storm', 3)) p.um = Math.min(100, p.um + (e.horde ? 1.5 : 10));
      if (e.elite && s.myth.gifts) {
        w.gift = { id: e.elite.id, name: e.elite.name, t: 20 };
        w.giftT = 0;
        this.stats();
        this.num(p, e.elite.name, 'heal');
      }
      if (e.bleed > 0 && s.myth.plague) {
        const L = this.foes
          .filter((f) => f !== e && !f.dead && Math.hypot(f.x - e.x, f.z - e.z) < 7)
          .sort((a, b) => a.bleed - b.bleed)
          .slice(0, 2);
        for (const f of L) {
          this.bleed(f);
          this.fx.sparks(f.x, 1, f.z, 6, [0xff9df0, LILAC], 7);
          this.fx.lance(e.x, e.z, Math.atan2(f.x - e.x, f.z - e.z), Math.hypot(f.x - e.x, f.z - e.z), 0.7, 0x4a0820, 0xff9df0, { dur: 0.35 });
        }
      }
      // omens
      if (this.omen('splinter') && e.dmg && (!e.horde || Math.random() < 0.12))
        for (let k = 0, n = e.kind === 'wisp' ? 3 : 5, a = rand(TAU); k < n; k++) this.shoot(e.x, e.z, a + (k / n) * TAU, 4.6, e.dmg * 0.5, 0.24, { shooter: e.kind, champion: e.elite?.id, move: 'shards' });
      if (this.omen('verse') && !e.again && !e.elite && !e.horde && e.pack !== 'boss' && Math.random() < 0.25) {
        // Reserve its place until it rises. A Sandbox pack can be refilled
        // immediately, even between the last kill and this delayed return.
        const court = this.objective?.lab && this.objective;
        if (court) court.returning++;
        this.after(0.9, () => {
          this.fx.beam(e.x, e.z, 0.8, 0xffe7a8, 0.6);
          const f = this.spawn(e.kind, e.x, e.z, e.plat, e.pack, false, true);
          if (court) {
            court.returning--;
            f.max = e.max;
            f.home = e.home;
            f.born = f.xpk = 0;
          }
          f.hp = f.max * 0.5;
          f.again = 1;
        });
      }
    }

    /* ---------- being hit ---------- */
    // Deflect each shot before contact, including a volley launched
    // within Whirlwind's radius. A swatted shot cannot land next frame.
    swatBolt(x, z) {
      const p = this.p;
      if (p?.act?.id !== 'whirl' || !this.worn('storm', 3) || Math.hypot(x - p.x, z - p.z) >= 3.5 * (1 + this.st.area)) return false;
      this.fx.sparks(x, 1, z, 3, [0xffffff, LILAC], 8);
      return true;
    }
    slip() {
      if (!(this.st.evade > 0) || (this.labHits?.evade() ?? Math.random()) >= this.st.evade) return false;
      this.p.inv = Math.max(this.p.inv, 0.35);
      this.num(this.p, 'Missed', 'heal');
      return true;
    }
    taken(d) {
      const s = this.st,
        w = this.pw;
      if (s.immovable) d *= 0.75;
      if (s.signature.parasol && w.shade > this.time) d *= 0.75;
      if (w.still >= 1 && s.myth.still) d *= 0.65;
      if (w.ward > 0) {
        const a = Math.min(w.ward, d);
        w.ward -= a;
        d -= a;
        this.fx.crest(this.p.x, this.p.z, 1, 1.7, 1.5, 0x8a5a1e, 0xffe9a0, { of: 1, dur: 0.35 });
        this.fx.shards(this.p.x, 1.1, this.p.z, 6, GILT, 5);
      }
      return d;
    }
    onHurt(damage) {
      const s = this.st,
        w = this.pw,
        p = this.p;
      if (w.hunger > 4) this.num(p, 'Lost', 'hurt');
      w.hunger = 0;
      if (s.immovable) w.hold = [p.vx, p.vz];
      if (damage > 0 && s.payback) w.payback = this.time + 4;
      if (s.thorns)
        this.near(p.x, p.z, 4, (e) => {
          this.hit(e, s.thorns, { proc: 1, knock: 2, credit: 'thorns' });
        });
      if (s.myth.martyr && this.time > (w.martyr || 0)) {
        w.martyr = this.time + 1;
        this.boom(p.x, p.z, 4.6, 2.5, { proc: 1, credit: 'martyr' });
      }
    }
    // true when a killing blow was turned away
    cheat() {
      const w = this.pw,
        p = this.p;
      if (!this.st.myth.husk || this.time < (w.husk || 0)) return false;
      w.husk = this.time + 60;
      p.hp = Math.round(this.st.life / 3);
      p.inv = Math.max(p.inv, 1.5);
      this.freeze = Math.max(this.freeze, 0.25);
      this.fx.beam(p.x, p.z, 0.8, VIOLET, 0.9);
      this.fx.crest(p.x, p.z, 0.5, 6, 2.6, INK, LILAC, { dur: 0.8 });
      this.fx.shards(p.x, 1.2, p.z, 24, [0x2a1a44, 0x6a5a8a, 0xffd98a], 9); // the cuirass, not you
      this.boom(p.x, p.z, 6, 4, { proc: 1, credit: 'husk' });
      this.ui.toast('The Empty Cuirass took that one');
      return true;
    }
    drinkOath() {
      const p = this.p;
      if (p.dead || p.flasks < 1 || this.pw.oath > this.time) return sfx('deny');
      p.flasks--;
      this.pw.oath = this.time + 6;
      this.onDrink();
      sfx('drink');
      if (!this.st.bottled) sfx('roar');
      this.fx.shards(p.x, 1.6, p.z, 10, [0xbfa4ff, 0xffffff, 0xffd98a], 6); // the glass
      // the circle he swore in, and it breaking
      this.fx.seal(p.x, p.z, 3.6, 1.4, 0xc060ff);
      this.fx.crack(p.x, p.z, 3.2, 1.6, 0.3, 0x9a4bff);
      this.fx.crest(p.x, p.z, 0.8, 2.6, 2.4, 0x14061c, 0xb060ff, { of: 4, dur: 0.7, lean: 0.25 });
      for (let i = 0; i < 7; i++) this.fx.spike(p.x + Math.sin(i * 0.9) * 2.9, p.z + Math.cos(i * 0.9) * 2.9, 0.55, i * 0.02, { yaw: i * 0.9, lean: 0.35, hold: 0.4, hot: OATH });
      this.num(p, 'Oath broken', 'heal');
    }

    /* ---------- moving and casting ---------- */
    onDodge() {
      this.pw.dodged = this.time;
      if (this.st.rollgain) this.p.um = Math.min(100, this.p.um + this.st.rollgain);
      if (this.st.signature.parasol) this.pw.shade = this.time + 1.5;
      this.pw.cut = this.st.myth.blink ? new Set() : null;
      if (this.pw.cut) {
        // the air is opened where you leave it, and again where you come out
        const { x, z } = this.p;
        this.fx.arc(x, 1.1, z, rand(TAU), 1.6, 2.6, 1, INK, 0xc9a2ff, { dur: 0.32, inner: 0.2, tilt: 0.5 });
        this.after(0.2, () => {
          const q = this.p,
            l = Math.hypot(q.x - x, q.z - z);
          if (l < 0.8) return;
          const f = Math.atan2(q.x - x, q.z - z);
          this.fx.lance(x, z, f, l + 1, 2.6, 0x1c0f3a, 0xd9b8ff, { dur: 0.5, y: 0.9 });
          this.fx.crest(x, z, 0.3, 1.3, 2.2, INK, 0x9a6fe0, { of: 3, dur: 0.45, lean: 0.1 });
          this.fx.flash(BRILLIANT, q.x, 1.3, q.z, 0.3, 0.9, 0.9, 0.22, 0x1c0f3a, 0xc9a2ff);
          this.fx.arc(q.x, 1.1, q.z, f, 1.8, 2.8, -1, INK, 0xc9a2ff, { dur: 0.36, inner: 0.2, tilt: -0.5 });
          this.fx.strew(SPARK, 10, (k) => [x + (q.x - x) * k, z + (q.z - z) * k], 1, [0xc9a2ff, 0xf0e0ff], 2, { s0: 0.2, s1: 0.4, l0: 0.25, l1: 0.5 });
        });
      }
    }
    onSkill(id) {
      const s = this.st, p = this.p;
      const log = this.report?.starLog;
      if (log && s.toll && id === 'night') log.row('eK2').casts++;
      if (p.act?.debt) {
        // everything you had, all at once: it comes in before it goes out
        this.fx.crest(p.x, p.z, 3.2, 0.6, 1.7, VIOLET, 0xffe6b0, { dur: 0.34, lean: -0.4 });
        this.fx.sparks(p.x, 1.2, p.z, 16, GILT, 13);
      }
      if (s.myth.hourglass && (this.quiver || this.bell || id !== 'whirl')) {
        shortenSkills(p, id, this.s.mods.leap === 'twice' && this.cdOf('leap'));
      }
    }
    onFire(a) {
      if (a.gleam) this.miracle();
      signatureFire(this, a);
      const p = this.p,
        f = this.hero.face,
        s = this.st,
        md = a.school || a.bow || a.bell ? a.mod : this.s.mods[a.id];
      if (a.id === 'attack' && a.n < 2 && s.myth.horizon) this.crescent(f, a.n ? 1 : -1);
      if (a.bow || a.bell) {
        if (a.id === 'roar') {
          if (s.secondwind) restoreDodge(s, p);
          if (md === 'encore') {
            p.cds.whirl = p.cds.leap = p.cds.chain = 0;
            if (this.s.mods.leap === 'twice') p.leaps = Math.max(p.leaps, 1);
          }
        }
        if (a.id === 'night' && s.moonlit) this.pw.moonlit = this.time + 5;
        return;
      }
      if (a.id === 'fissure' && this.worn('condemned', 2)) this.embers(p.x, p.z, f, 9);
      if (a.id === 'chain' && this.worn('butcher', 2)) this.fx.arc(p.x + Math.sin(f) * 1.6, 1.2, p.z + Math.cos(f) * 1.6, f, 4.6, 2.5, -1, 0x1c030e, 0xff9dbb, { dur: 0.5, inner: 0.05, tilt: 0.3 }); // one hook, all the way through
      if (a.id === 'chain' && this.worn('butcher', 2)) this.fx.claws(p.x + Math.sin(f) * 3.4, p.z + Math.cos(f) * 3.4, f, 5.5, 2.6, 0x2a0614, 0xe39ab2, 1.5);
      if (a.id === 'chain' && this.worn('butcher', 2)) this.fx.spill(p.x + Math.sin(f) * 4, p.z + Math.cos(f) * 4, f, 1.6, 5, 0x5a0a28, 0xe39ab2, 1.6);
      if (a.id === 'fissure' && md === 'stones') this.stones(p.x, p.z, f, a.debt);
      if (a.id === 'roar') {
        if (s.secondwind) restoreDodge(s, p);
        if (md === 'encore') {
          p.cds.fissure = p.cds.leap = p.cds.chain = 0;
          if (this.s.mods.leap === 'twice') p.leaps = Math.max(p.leaps, 1);
          this.num(p, 'Encore', 'heal');
        }
        if (s.myth.soloist) for (let k = 0; k < 6; k++) this.fissure(f + (k * TAU) / 6, 1, p.x, p.z, undefined, 'soloist');
      }
      if (a.id === 'night' && s.moonlit) this.pw.moonlit = this.time + 5;
      if (a.id === 'night' && md === 'rain' && this.worn('vigil', 4))
        for (let k = 0; k < 7; k++)
          this.after(1.2 + k * 0.13, () => {
            const rain = this.labHits?.rain ?? rand;
            const e = (rain.pick ?? pick)(this.foes.filter((q) => !q.dead && Math.hypot(q.x - p.x, q.z - p.z) < 13)) || {
              x: p.x + rain(-5, 5),
              z: p.z + rain(-5, 5),
            };
            this.skySword(e.x, e.z, 2.4, 3 * Math.sqrt(1 + s.area), nightPower('rain') * 0.5, 0.32, a);
          });
    }
    // the condemned walk on coals
    embers(x, z, f, L) {
      const sx = Math.sin(f),
        sz = Math.cos(f);
      this.fx.lance(x, z, f, L, 2, 0x5a2408, 0xffc270, { dur: 0.45, y: 0.4 });
      this.fx.strew(FLAME, 16, (q) => [x + sx * (1 + q * L), z + sz * (1 + q * L)], 0.3, EMBER, 2, { r: 0.7, up: 1.3, g: -2, s0: 0.35, s1: 0.8, l0: 0.4, l1: 0.9 });
    }
    onLand() {
      signatureLand(this);
      const p = this.p;
      if (this.st.footfall) sureSwing(p, 'footfall');
      if (this.worn('condemned', 2)) {
        this.fx.crest(p.x, p.z, 0.8, 3.4, 1.4, 0x7a2f0a, 0xffd08a, { of: 2, dur: 0.5, lean: 0.5 });
        this.fx.scatter(FLAME, p.x, 0.4, p.z, 16, EMBER, 6, { r: 2, up: 1, g: -1.5, s0: 0.4, s1: 0.9, l0: 0.4, l1: 0.9 });
      }
      if (this.worn('condemned', 4)) {
        if (this.quiver) this.quiver.rayBurst(4, 1.26, 'fissure');
        else if (this.bell) this.bell.area({ x: p.x, z: p.z }, 4.6, 2.4, { src: 'fissure', proc: 1 });
        else for (let k = 0; k < 4; k++) this.fissure(this.hero.face + (k * TAU) / 4, 0.6, p.x, p.z);
      }
    }
    onCaught(e, md) {
      if (this.st.signature.widow) this.pw.silk = this.time + 3;
      if (md === 'leash') e.leash = 5;
      if (this.worn('butcher', 3)) this.bleed(e);
    }
    onNight(x, z, r, mult, debt, mod = this.s.mods.night) {
      if (this.worn('vigil', 2)) {
        // the watch is kept: a ring of moons, and the light standing up round it
        this.fx.seal(x, z, r, 1.8, MOON[0]);
        this.fx.crest(x, z, r * 0.5, r, 2.6, MOON[2], MOON[1], { of: 1, dur: 0.8, lean: 0.15 });
        this.fx.scatter(SPARK, x, 0.6, z, 16, MOON, 5, { r: r * 0.7, up: 1.2, g: -0.5, s0: 0.25, s1: 0.5 });
      }
      if (this.worn('vigil', 4)) this.after(0.9, () => this.skySword(x, z, 4, r * 0.8, mult * 0.5, 0.45, { debt }));
      if (mod !== 'stand') return;
      this.tasks.push(pulses(6, 1, () => {
        this.fx.ring(x, z, r, VIOLET, 0.5);
        this.near(x, z, r, (e) => this.hit(e, 1.2, { src: 'night', proc: 1, knock: 1, debt }));
        sfx('boom', 0.4, this.pan(x));
      }));
    }
    crescent(f, side) {
      const hit = new Set(),
        x = this.p.x,
        z = this.p.z,
        sx = Math.sin(f),
        sz = Math.cos(f),
        seed = rand(1),
        S = this.fx.strokes;
      this.fx.add(null, 0.5, (t) => {
        const d = 1 + t * 8,
          X = x + sx * d,
          Z = z + sz * d,
          al = Math.min(1, (1 - t) * 4);
        // the edge of the swing, still going: a bow of light with a darker one inside it
        S.add(ARC, X - sx * 1.5, 1.05, Z - sz * 1.5, f, 2.1, 0.7, 2.5, 0, 0, 0.3 + t * 0.3, side, VIOLET, al, 0xf0e4ff, seed, side * 0.16);
        S.add(ARC, X - sx * 1.9, 1, Z - sz * 1.9, f, 1.7, 0.7, 2.3, 0, 0, 0.36 + t * 0.4, side, INK, al * 0.8, LILAC, seed + 0.3, side * 0.16);
        if (Math.random() < 0.5) this.fx.mote(X + rand(-1, 1) * sz, 1, Z - rand(-1, 1) * sx, { c: LILAC, k: SPARK, s: 0.3, l: 0.3 });
        this.near(X, Z, 1.1, (e) => {
          if (hit.has(e)) return;
          hit.add(e);
          this.hit(e, 0.5, { proc: 1, knock: 2, credit: 'horizon' });
        });
      });
    }
    stones(x, z, f, debt) {
      const L = 10 * (1 + this.st.area),
        sx = Math.sin(f),
        sz = Math.cos(f);
      let l = 3.4,
        tk = 0.7,
        v = 0.35;
      this.tasks.push((dt) => {
        l -= dt;
        tk -= dt;
        v -= dt;
        if (v <= 0) {
          v = 0.3;
          for (let n = 1.2; n < L; n += 1.1) this.fx.spike(x + sx * n + rand(-0.5, 0.5), z + sz * n + rand(-0.5, 0.5), 0.95);
        }
        if (tk <= 1e-9) {
          tk += 0.5;
          for (const e of [...this.foes]) {
            const n = (e.x - x) * sx + (e.z - z) * sz,
              q = Math.abs((e.x - x) * sz - (e.z - z) * sx);
            if (n > 0 && n < L + e.r && q < 1.3 + e.r) this.hit(e, 0.45, { dot: 1, src: 'fissure', debt });
          }
        }
        return l > 0;
      });
    }

    /* ---------- every frame ---------- */
    updatePowers(dt) {
      const p = this.p,
        s = this.st,
        w = this.pw,
        i = this.in;
      if (!w || p.dead) return;
      if (w.hold) {
        [p.vx, p.vz] = w.hold;
        w.hold = null;
      }
      p.um = Math.min(100, p.um + s.umr * dt);
      const mend = s.regen + (s.regenp || 0) * s.life;
      if (mend) this.mend(mend * dt);
      w.near = 0;
      let awake = false;
      const mendFoes = this.omen('mend');
      for (const e of this.foes) {
        if (e.dead) continue;
        if ((s.crowd || s.duel || s.signature.doves) && Math.hypot(e.x - p.x, e.z - p.z) < 6 + e.r) w.near++;
        if (e.st !== 'idle') awake = true;
        if (e.leash > 0) {
          e.leash -= dt;
          if (Math.random() < dt * 6) this.fx.mote(e.x + rand(-0.5, 0.5), rand(0.4, 1.6), e.z, { c: LILAC, vy: 0.6, s: 0.25 });
        }
        if (mendFoes && !e.labDummy && e.kind !== 'boss' && e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * 0.02 * dt);
      }
      if (w.rush && (w.rush -= dt) <= 0) {
        w.rush = 0;
        this.stats();
      }
      if (w.gift) this.useGift(dt);
      // plant your feet
      if (s.myth.still) {
        const calm = Math.hypot(i.mx, i.my) < 0.2 && !['dodge', 'leap', 'arrive'].includes(p.act?.id);
        w.still = calm ? w.still + dt / 0.7 : 0;
        if (w.still >= 1 && (w.stillT = (w.stillT || 0) - dt) <= 0) {
          w.stillT = 0.7;
          if (w.still < 1.1) {
            this.fx.seal(p.x, p.z, 2, 0.9, LILAC);
            this.fx.crest(p.x, p.z, 2.1, 1.7, 0.9, INK, LILAC, { dur: 0.6, lean: 0 });
          }
          this.fx.scatter(DROP, p.x, 0.1, p.z, 3, [LILAC, 0x5a35d0], 2, { r: 1.7, up: 0.9, g: -0.6, s0: 0.14, s1: 0.26 }); // still water, falling upwards
        }
      }
      if (w.still >= 1 && s.myth.still && !(w.pond && !w.pond.dead)) {
        let al = 0.01, X = p.x, Z = p.z, was = this.time;
        const it = (w.pond = this.fx.add(null, 1e9, () => {
          const on = w.still >= 1 && this.st.myth.still && !this.p.dead, step = Math.min(0.1, this.time - was);
          was = this.time;
          if (on) (X = this.p.x), (Z = this.p.z);
          al += ((on ? 1 : 0) - al) * Math.min(1, step * 7);
          if (!on && al < 0.03) return this.fx.kill(it);
          this.fx.mirror(X, Z, 2.2, this.time % 100, 0x05030c, 0xb79bff, al);
        }));
      }
      if (w.cut && p.act?.id === 'dodge')
        this.near(p.x, p.z, 1, (e) => {
          if (w.cut.has(e)) return;
          w.cut.add(e);
          this.hit(e, 1.8, { proc: 1, src: 'blink', knock: 2 });
        });
      if (p.act?.id === 'whirl' && this.worn('storm', 2) && (w.stormT = (w.stormT || 0) - dt) <= 0) {
        // the eye of it: wind the colour of lightning, and now and then the lightning
        w.stormT = 0.17;
        const r = 3.6 * (1 + s.area),
          a = rand(TAU);
        this.fx.arc(p.x, rand(0.5, 1.9), p.z, a, r, 2.4, 1, 0x2a5a9c, 0xc9f6ff, { dur: 0.3, inner: 0.72 });
        this.fx.bolt(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r, 0x3f7fd0, 0xe6fbff);
        this.fx.scatter(SPARK, p.x + Math.sin(a) * r, 0.3, p.z + Math.cos(a) * r, 3, STORM, 5, { s0: 0.2, s1: 0.4, l0: 0.2, l1: 0.45 });
      }
      if (w.oath > this.time && Math.random() < dt * 34) this.fx.mote(p.x + rand(-0.6, 0.6), rand(0.1, 1.5), p.z + rand(-0.6, 0.6), { k: FLAME, c: pick([0x9a4bff, LILAC, 0xf0e0ff]), vy: 2.4, s: rand(0.8, 1.5), l: 0.5 });
      if (s.myth.hunger && w.hunger > 4 && Math.random() < dt * w.hunger * 0.5) this.fx.mote(p.x + rand(-0.6, 0.6), 0.2, p.z + rand(-0.6, 0.6), { k: SPARK, c: 0xffd98a, vy: 1.8, s: 0.28, l: 0.7 });
      if (s.myth.tread) {
        w.treadT = (w.treadT || 0) - dt;
        if (w.treadT <= 0 && p.moving > 0.4) {
          w.treadT = 0.32;
          w.zones.push({ x: p.x, z: p.z, r: 1.25, l: 2.4 });
          // one foot and then the other, in ink that dries from the edge
          const side = (w.foot = -(w.foot || 1)) * 0.28, h = this.hero.face, fx = p.x + Math.cos(h) * side, fz = p.z - Math.sin(h) * side;
          this.fx.blast(p.x, p.z, 1.5, 0x3a1470, 0xb79bff, 1.6);
          this.fx.spill(fx, fz, h, 0.95, 1.9, 0x0c0616, 0x8a5ad0, 2.4);
          this.fx.scatter(FLAME, p.x, 0.15, p.z, 3, [VIOLET, LILAC], 1.2, { r: 0.8, up: 1.2, g: -0.8, s0: 0.3, s1: 0.6 });
        }
      }
      if (w.zones.length) {
        for (const z of w.zones) z.l -= dt;
        w.zones = w.zones.filter((z) => z.l > 0);
        if ((w.zoneT -= dt) <= 1e-9) {
          w.zoneT += 0.5;
          for (const e of [...this.foes]) if (w.zones.some((z) => Math.hypot(z.x - e.x, z.z - e.z) < z.r + e.r)) this.hit(e, 0.4, { dot: 1, credit: 'tread' });
        }
      }
      this.moon(dt, !!s.myth.moon);
      if (awake && this.omen('ash') && (!this.run?.stolen || this.run.returned) && (w.ash -= dt) <= 0) {
        w.ash = rand(3, 5);
        const x = p.x, z = p.z, r = 2.2;
        const mark = this.fx.decal('circle', x, z, { r, dur: 1 });
        syncWarning(this.tasks, mark, () => {
          this.fx.beam(x, z, 1.4, 0xffb27a, 0.35);
          this.fx.burst(x, 0.4, z, 10, [0xf0302e, 0xffe0a0], 6);
          sfx('boom', 0.5, this.pan(x));
          this.blow({ omen: 'ash' }, (a, b) => Math.hypot(a - x, b - z) < r, 20 * D.scaleDmg(this.threat), 'enemy', 'ash');
        });
      }
    }
    useGift(dt) {
      const g = this.pw.gift,
        p = this.p;
      g.t -= dt;
      this.pw.giftT -= dt;
      if (g.t <= 0) {
        this.pw.gift = null;
        this.pw.ward = 0;
        this.stats();
        return;
      }
      // it burns at your feet for as long as you have it
      if ((this.pw.giftFx = (this.pw.giftFx || 0) - dt) <= 0) {
        this.pw.giftFx = 0.45;
        this.fx.crest(p.x, p.z, 0.95, 1.15, 0.8, g.id === 'blaze' ? 0x2a0a02 : 0x5a3a08, g.id === 'blaze' ? 0xff8a2a : 0xffc861, { of: 4, dur: 0.62, lean: 0.1 });
        this.fx.seal(p.x, p.z, 1.3, 0.95, g.id === 'blaze' ? 0xffb070 : 0xffe9a0);
        this.fx.scatter(FLAME, p.x, 0.2, p.z, 4, g.id === 'blaze' ? EMBER : GILT, 1.4, { r: 0.8, up: 1.4, g: -0.8, s0: 0.5, s1: 0.9 });
      }
      if (this.pw.giftT > 0) return;
      if (g.id === 'blaze') {
        this.pw.giftT = 1;
        this.fx.crest(p.x, p.z, 0.8, 4.4, 2.2, 0x2a0a02, 0xff8a2a, { of: 4, dur: 0.6, lean: 0.3 });
        this.fx.blast(p.x, p.z, 4.6, 0x2a0f04, 0xffb060, 0.5);
        this.fx.scatter(FLAME, p.x, 0.4, p.z, 12, EMBER, 8, { r: 1, up: 0.5, g: -1, s0: 0.4, s1: 0.8, l0: 0.3, l1: 0.6 });
        this.near(p.x, p.z, 4.4, (e) => this.hit(e, 0.8, { proc: 1, knock: 1, credit: 'gifts' }));
      } else if (g.id !== 'quick') {
        this.pw.giftT = 4;
        this.pw.ward = this.st.life * 0.25;
        this.fx.seal(p.x, p.z, 1.8, 1, 0xffe9a0);
        this.fx.crest(p.x, p.z, 1.6, 1.4, 1.9, 0x8a5a1e, 0xffe9a0, { of: 1, dur: 0.7, lean: 0 });
      }
    }
    moon(dt, on) {
      if (!on) return;
      const p = this.p,
        w = this.pw;
      w.moonA += dt * 3.6;
      const x = p.x + Math.sin(w.moonA) * 2.7,
        z = p.z + Math.cos(w.moonA) * 2.7;
      // a small eclipse, the light going round it as it goes round you, and the leash it swings on
      if (!w.moonFx || w.moonFx.dead)
        w.moonFx = this.fx.add(null, 1e9, () => {
          const a = w.moonA,
            q = this.p;
          if (q.dead || !this.st.myth.moon) return;
          this.fx.strokes.add(ARC, q.x, 0.95, q.z, a - 0.95, 1.9, 2.25, 3.05, 0, 0, 0.32, 1, INK, 0.85, LILAC, 0.4);
          this.fx.orb(q.x + Math.sin(a) * 2.7, 1.15 + Math.sin(a * 2) * 0.15, q.z + Math.cos(a) * 2.7, 1.15, this.time % 60, 0x0c0418, 0xd9b8ff, a);
        });
      if (Math.random() < dt * 14) this.fx.mote(x, 1.1, z, { c: LILAC, k: SPARK, s: 0.3, l: 0.4, vy: 0.2 });
      this.near(x, z, 0.65, (e) => {
        if ((w.moonHit.get(e) || 0) > this.time) return;
        if (w.moonHit.size > 400) w.moonHit.clear();
        w.moonHit.set(e, this.time + 0.6);
        this.hit(e, 0.8, { proc: 1, knock: 3, credit: 'moon' });
      });
    }
    // what is running on you right now, for the HUD: [{ id, name, n?, t? }]
    buffs() {
      const w = this.pw,
        L = [],
        p = this.p;
      if (!w || !p) return L;
      if (this.boss?.riposte > 0) L.push({ id: 'riposte', name: 'Riposte', t: this.boss.riposte });
      else if (p.sure && p.sureT > 0) L.push({ id: 'attack', name: this.quiver ? 'Next shot is critical' : this.bell ? 'Next bell swing is critical' : 'Next sword swing is critical', t: p.sureT });
      if (this.st.thread && p.cleanT > 0) L.push({ id: 'star-key-dK2', name: 'Dodge refunded', n: '+1' });
      if (this.s.job === 'gladiator') arenaBuffs(this, L);
      this.quiver?.mastery?.buffs(L);
      this.bell?.pathBuffs?.(L);
      signatureBuffs(this, L);
      if (p.roar > 0) L.push({ id: 'roar', name: this.quiver ? 'Focus' : this.bell ? 'Fervour' : 'Crowd’s Roar', t: p.roar });
      if (this.bell?.witness) L.push({ id: 'chain', name: 'False Witness', t: this.bell.curse.until - this.time });
      if (this.st.payback && w.payback > this.time) L.push({ id: 'star-arm-c', name: 'Payback', t: w.payback - this.time });
      if (this.st.moonlit && w.moonlit > this.time) L.push({ id: 'star-arm-e', name: 'Moonlit Steel', t: w.moonlit - this.time });
      if (this.st.eclipse && lowLife(this.st, p)) L.push({ id: 'star-key-eK', name: 'Total Eclipse' });
      if (this.st.myth.hunger && w.hunger) L.push({ id: 'hunger', name: 'Guest of Honour', n: `+${Math.round(w.hunger * 4)}%` });
      if (this.st.myth.oath && w.oath > this.time) L.push({ id: 'oath', name: 'Oath broken', t: w.oath - this.time });
      if (w.gift) L.push({ id: 'gift', name: w.gift.name, t: w.gift.t });
      if (this.st.myth.still && w.still >= 1) L.push({ id: 'still', name: 'Stillwater' });
      if (this.st.myth.husk && w.husk > this.time) L.push({ id: 'husk', name: 'Empty Cuirass mending', t: w.husk - this.time });
      return L;
    }
  };
