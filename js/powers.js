// What mythics, sets, keystones, affixes, third modifiers and omens do. Combat, ai and loot call in through single lines:
// dealt, onHit, onSlay, taken, slip, onHurt, cheat, onDodge, onSkill, onFire, onLand, onCaught, onNight.
import { T, TAU, rand, pick, ico, pbr } from './gfx.js';
import { sfx } from './audio.js';
import * as D from './data.js';
import { VIOLET, LILAC } from './fxskills.js';
import { signatureDamage, signatureHit, signatureKill, signatureFire, signatureLand, signatureBuffs } from './signature_powers.js';

let crescent = null;

export const Powers = (Base) =>
  class extends Base {
    begin() {
      this.pw = { hunger: 0, near: 0, src: null, ward: 0, still: 0, zones: [], zoneT: 0, dodged: -9, moonA: 0, moonHit: new Map(), ash: 3 };
      super.begin();
    }
    // short-lived gifts and omens bend the sheet; everything permanent is in D.statsOf
    stats() {
      const s = super.stats(),
        w = this.pw;
      if (this.omen('thin')) s.gain = (1 + s.gain) * 0.7 - 1;
      if (w?.gift?.id === 'quick') {
        s.aspd += 0.3;
        s.ms += 0.3;
      }
      if (w?.rush) s.ms += s.rush;
      return s;
    }
    worn(id, n) {
      return this.st.sets[id] >= n;
    }

    /* ---------- paying for skills ---------- */
    costOf(id) {
      const s = this.st;
      let c = D.SKILLS[id].cost;
      if (id === 'whirl' && s.stormeye) c *= 0.6;
      if (id === 'chain' && s.myth.catcher) c *= 3;
      if (id === 'night' && this.worn('vigil', 2)) c *= 0.5;
      return c;
    }
    cdOf(id) {
      if (id === 'chain' && this.st.myth.catcher) return 0;
      return D.SKILLS[id].cd * (1 - this.st.cdr) * (1 - (this.st['cd_' + id] || 0));
    }
    canPay(id) {
      const c = this.costOf(id);
      return this.st.blood ? this.p.hp > c * 0.003 * this.st.life + 1 : this.p.um >= c;
    }
    pay(id, dt = 1) {
      const c = this.costOf(id) * dt,
        p = this.p;
      if (dt === 1) this.pw.full = p.um >= 99;
      if (this.st.blood) p.hp = Math.max(1, p.hp - c * 0.003 * this.st.life);
      else p.um -= c;
    }
    spent() {
      return this.st.blood ? this.p.hp <= this.st.life * 0.04 : this.p.um <= 0;
    }
    dodgeRate() {
      return (1 + (this.st.dodger || 0)) * (this.st.immovable ? 0.5 : 1) * (this.omen('breath') ? 2 / 3 : 1);
    }
    flaskMul() {
      return (1 + this.st.flaskp) * (this.omen('dry') ? 0.5 : 1);
    }

    /* ---------- dealing ---------- */
    dealt(e, o) {
      const s = this.st,
        w = this.pw,
        p = this.p,
        skill = D.SKILLS[o.src];
      w.src = o.src || null;
      let m = 1;
      if (s.bossd && (e.elite || e.kind === 'boss')) m += s.bossd;
      if (s.full && e.hp >= e.max * 0.95) m += s.full;
      if (s.afterd && this.time - w.dodged < 3) m += s.afterd;
      if (s.crowd) m += s.crowd * Math.min(6, w.near);
      if (s.headsman && e.hp >= e.max * 0.3) m *= 0.9;
      if (s.naked) m *= 1.4;
      if (s.perfect && o.sw > 1.5) m *= 2.5;
      if (s.darling && !(p.roar > 0)) m *= 0.85;
      if (s.blood && skill) m *= 1.4;
      if (s.myth.wager) m *= rand(0, 3);
      if (s.myth.hunger) m *= 1 + w.hunger * 0.04;
      if (w.still >= 1 && s.myth.still) m *= 1.35;
      if (w.oath > this.time) m *= 2;
      if (w.debt && skill && w.debt.id === o.src && (o.src === 'whirl' ? w.debt.act === p.act : w.debt.t > this.time)) m *= 1.8;
      if (e.bleed > 0 && this.worn('butcher', 2)) m *= 1.25;
      if (o.src === 'whirl' && this.s.mods.whirl === 'grind' && p.act?.id === 'whirl') m *= 1 + Math.min(0.75, p.act.t * 0.25);
      return m * signatureDamage(this, e, o);
    }
    onHit(e, d, crit, o) {
      if (e.leash > 0) this.bind(e, d);
      if (o.dot) return;
      const s = this.st,
        w = this.pw,
        p = this.p;
      if (crit && this.worn('vigil', 3) && p.cds.night > 0) p.cds.night -= 0.5;
      if (e.bleed > 0 && this.worn('butcher', 3)) this.heal(s.life * 0.005, 1);
      if (o.src === 'fissure' && this.worn('condemned', 3) && e.kind !== 'boss') {
        e.stun = Math.max(e.stun, e.elite ? 0.5 : 1);
        this.cancel(e);
      }
      if (o.proc) return;
      if (s.bleedc && Math.random() < s.bleedc) this.bleed(e);
      if (!o.sw) return;
      signatureHit(this, e, d, o);
      if (s.myth.plague) this.bleed(e);
      if (s.echo && Math.random() < s.echo) this.after(0.13, () => this.hit(e, o.sw, { proc: 1, sw: o.sw, knock: 1 }));
      if (s.myth.applause) this.after(0.5, () => this.harm(e, d * 0.4, 'applause'));
      if (crit && s.myth.verdict && this.time > (w.verdict || 0)) {
        w.verdict = this.time + 1;
        this.skySword(e.x, e.z, 2.4, 2.4, 2, 0.3);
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
      this.pw.src = null;
      if (e.hp <= 0) this.slay(e);
    }
    bind(e, d) {
      const src = this.pw.src;
      for (const f of [...this.foes])
        if (f !== e && f.leash > 0 && !f.dead && Math.hypot(f.x - e.x, f.z - e.z) < 16) {
          this.harm(f, d * 0.4, 'link');
          this.fx.sparks(f.x, 1, f.z, 2, [LILAC], 5);
        }
      this.pw.src = src;
    }
    bleed(e) {
      if (e.dead) return;
      e.bleed = Math.max(e.bleed, 4);
    }
    bleedMul() {
      return 0.375 * (1 + (this.st.bleedm || 0));
    }
    onSlay(e) {
      const s = this.st,
        w = this.pw,
        p = this.p,
        m = this.s.mods,
        src = w.src;
      signatureKill(this);
      if (s.myth.hunger) w.hunger = Math.min(25, w.hunger + (e.horde ? 0.25 : 1));
      if (s.darling && p.roar > 0) p.roar = Math.min(12, p.roar + 1);
      if (s.rush) {
        const had = w.rush;
        w.rush = 3;
        if (!had) this.stats();
      }
      if (src === 'leap' && m.leap === 'hunt') p.cds.leap = 0;
      if (src === 'blink') p.dodges = Math.min(s.motion ? 2 : 1, p.dodges + 1);
      if (p.act?.id === 'whirl' && this.worn('storm', 3)) p.um = Math.min(100, p.um + (e.horde ? 1.5 : 10));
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
        }
      }
      // omens
      if (this.omen('splinter') && e.dmg && (!e.horde || Math.random() < 0.12))
        for (let k = 0, n = e.kind === 'wisp' ? 3 : 5, a = rand(TAU); k < n; k++) this.shoot(e.x, e.z, a + (k / n) * TAU, 4.6, e.dmg * 0.5, 0.24);
      if (this.omen('verse') && !e.again && !e.elite && !e.horde && e.pack !== 'boss' && Math.random() < 0.25)
        this.after(0.9, () => {
          this.fx.beam(e.x, e.z, 0.8, 0xffe7a8, 0.6);
          const f = this.spawn(e.kind, e.x, e.z, e.plat, e.pack, false, true);
          f.hp = f.max * 0.5;
          f.again = 1;
        });
    }

    /* ---------- being hit ---------- */
    slip() {
      if (!(this.st.evade > 0) || Math.random() >= this.st.evade) return false;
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
        this.fx.ring(this.p.x, this.p.z, 1.6, 0xffe9a0, 0.3);
      }
      return d;
    }
    onHurt() {
      const s = this.st,
        w = this.pw,
        p = this.p;
      if (w.hunger > 4) this.num(p, 'Lost', 'hurt');
      w.hunger = 0;
      if (s.immovable) w.hold = [p.vx, p.vz];
      if (s.thorns)
        this.near(p.x, p.z, 4, (e) => {
          this.hit(e, s.thorns, { proc: 1, knock: 2, credit: 'thorns' });
        });
      if (s.myth.martyr && this.time > (w.martyr || 0)) {
        w.martyr = this.time + 1;
        this.boom(p.x, p.z, 4.6, 2.5, { proc: 1 });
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
      this.fx.beam(p.x, p.z, 1.4, VIOLET, 0.9);
      this.boom(p.x, p.z, 6, 4, { proc: 1 });
      this.ui.toast('The Empty Cuirass took that one');
      return true;
    }
    drinkOath() {
      const p = this.p;
      if (p.dead || p.flasks < 1 || this.pw.oath > this.time) return sfx('deny');
      p.flasks--;
      this.pw.oath = this.time + 6;
      sfx('drink');
      sfx('roar');
      this.fx.ring(p.x, p.z, 4, LILAC, 0.5);
      this.num(p, 'Oath broken', 'heal');
    }

    /* ---------- moving and casting ---------- */
    onDodge() {
      this.pw.dodged = this.time;
      if (this.st.signature.parasol) this.pw.shade = this.time + 1.5;
      this.pw.cut = this.st.myth.blink ? new Set() : null;
    }
    onSkill(id) {
      const s = this.st,
        w = this.pw,
        p = this.p;
      if (id === 'whirl') w.full = p.um >= 99;
      w.debt = s.myth.debt && w.full ? { id, act: p.act, t: this.time + 3 } : null;
      if (w.debt) this.fx.ring(p.x, p.z, 2.6, LILAC, 0.4);
      w.full = false;
      if (s.myth.hourglass && id !== 'whirl') for (const k in p.cds) if (k !== id && p.cds[k] > 0) p.cds[k] -= 1;
    }
    onFire(a) {
      if (a.gleam) this.miracle();
      signatureFire(this, a);
      const p = this.p,
        f = this.hero.face,
        s = this.st,
        md = this.s.mods[a.id];
      if (a.id === 'attack' && a.n < 2 && s.myth.horizon) this.crescent(f, a.n ? 1 : -1);
      if (a.id === 'fissure' && md === 'stones') this.stones(p.x, p.z, f);
      if (a.id === 'roar') {
        if (md === 'encore') {
          p.cds.fissure = p.cds.leap = p.cds.chain = 0;
          this.num(p, 'Encore', 'heal');
        }
        if (s.myth.soloist) for (let k = 0; k < 6; k++) this.fissure(f + (k * TAU) / 6, 1, p.x, p.z);
      }
      if (a.id === 'night' && md === 'rain' && this.worn('vigil', 4))
        for (let k = 0; k < 7; k++)
          this.after(1.2 + k * 0.13, () => {
            const e = pick(this.foes.filter((q) => !q.dead && Math.hypot(q.x - p.x, q.z - p.z) < 13)) || {
              x: p.x + rand(-5, 5),
              z: p.z + rand(-5, 5),
            };
            this.skySword(e.x, e.z, 2.4, 3 * Math.sqrt(1 + s.area), 1.35, 0.32);
          });
    }
    onLand() {
      signatureLand(this);
      const p = this.p;
      if (this.worn('condemned', 4)) for (let k = 0; k < 4; k++) this.fissure(this.hero.face + (k * TAU) / 4, 0.6, p.x, p.z);
    }
    onCaught(e, md) {
      if (this.st.signature.widow) this.pw.silk = this.time + 3;
      if (md === 'leash') e.leash = 5;
      if (this.worn('butcher', 3)) this.bleed(e);
    }
    onNight(x, z, r, mult) {
      if (this.worn('vigil', 4)) this.after(0.9, () => this.skySword(x, z, 4, r * 0.8, mult * 0.5, 0.45));
      if (this.s.mods.night !== 'stand') return;
      let l = 6,
        tk = 1;
      this.tasks.push((dt) => {
        l -= dt;
        tk -= dt;
        if (tk <= 0) {
          tk = 1;
          this.fx.ring(x, z, r, VIOLET, 0.5);
          this.near(x, z, r, (e) => this.hit(e, 1.2, { src: 'night', proc: 1, knock: 1 }));
          sfx('boom', 0.4, this.pan(x));
        }
        return l > 0;
      });
    }
    crescent(f, side) {
      crescent ??= (() => {
        const g = new T.TorusGeometry(1.15, 0.16, 4, 14, 2.3).rotateZ(Math.PI / 2 - 1.15).rotateX(Math.PI / 2);
        g.scale(1, 0.35, 1);
        g.userData.keep = 1;
        return g;
      })();
      const m = new T.Mesh(crescent, new T.MeshBasicMaterial({ color: LILAC })),
        hit = new Set(),
        x = this.p.x,
        z = this.p.z,
        sx = Math.sin(f),
        sz = Math.cos(f);
      m.rotation.set(0, f, side * 0.18);
      this.fx.add(m, 0.5, (t, q) => {
        const d = 1 + t * 8,
          X = x + sx * d,
          Z = z + sz * d;
        q.position.set(X, 1, Z);
        q.scale.setScalar(t > 0.8 ? Math.max(0.05, (1 - t) * 5) : 1);
        this.near(X, Z, 1.1, (e) => {
          if (hit.has(e)) return;
          hit.add(e);
          this.hit(e, 0.5, { proc: 1, knock: 2 });
        });
      });
    }
    stones(x, z, f) {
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
        if (tk <= 0) {
          tk = 0.5;
          for (const e of [...this.foes]) {
            const n = (e.x - x) * sx + (e.z - z) * sz,
              q = Math.abs((e.x - x) * sz - (e.z - z) * sx);
            if (n > 0 && n < L + e.r && q < 1.3 + e.r) this.hit(e, 0.45, { dot: 1, src: 'fissure' });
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
      if (mend) p.hp = Math.min(s.life, p.hp + mend * dt);
      w.near = 0;
      let awake = false;
      const mendFoes = this.omen('mend');
      for (const e of this.foes) {
        if (e.dead) continue;
        if ((s.crowd || s.signature.doves) && Math.hypot(e.x - p.x, e.z - p.z) < 6 + e.r) w.near++;
        if (e.st !== 'idle') awake = true;
        if (e.leash > 0) {
          e.leash -= dt;
          if (Math.random() < dt * 6) this.fx.mote(e.x + rand(-0.5, 0.5), rand(0.4, 1.6), e.z, { c: LILAC, vy: 0.6, s: 0.25 });
        }
        if (mendFoes && e.kind !== 'boss' && e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * 0.02 * dt);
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
          this.fx.pool(p.x, p.z, 2.1, 1.1);
        }
      }
      if (w.cut && p.act?.id === 'dodge')
        this.near(p.x, p.z, 1, (e) => {
          if (w.cut.has(e)) return;
          w.cut.add(e);
          this.hit(e, 1.8, { proc: 1, src: 'blink', knock: 2 });
        });
      if (p.act?.id === 'whirl' && this.worn('storm', 3)) {
        const r = 3.5 * (1 + s.area);
        for (const b of this.bolts)
          if (Math.hypot(b.x - p.x, b.z - p.z) < r) {
            b.l = 0;
            this.fx.sparks(b.x, 1, b.z, 3, [0xffffff, LILAC], 8);
          }
      }
      if (s.myth.tread) {
        w.treadT = (w.treadT || 0) - dt;
        if (w.treadT <= 0 && p.moving > 0.4) {
          w.treadT = 0.32;
          w.zones.push({ x: p.x, z: p.z, r: 1.25, l: 2.4 });
          this.fx.pool(p.x, p.z, 1.25, 2.4);
        }
      }
      if (w.zones.length) {
        for (const z of w.zones) z.l -= dt;
        w.zones = w.zones.filter((z) => z.l > 0);
        if ((w.zoneT -= dt) <= 0) {
          w.zoneT = 0.5;
          for (const e of [...this.foes]) if (w.zones.some((z) => Math.hypot(z.x - e.x, z.z - e.z) < z.r + e.r)) this.hit(e, 0.4, { dot: 1 });
        }
      }
      this.moon(dt, !!s.myth.moon);
      if (awake && this.omen('ash') && (!this.run?.stolen || this.run.returned) && (w.ash -= dt) <= 0) {
        w.ash = rand(3, 5);
        const x = p.x,
          z = p.z;
        this.fx.decal('circle', x, z, { r: 2, dur: 1 });
        this.after(1, () => {
          this.fx.beam(x, z, 1.4, 0xffb27a, 0.35);
          this.fx.burst(x, 0.4, z, 10, [0xf0302e, 0xffe0a0], 6);
          sfx('boom', 0.5, this.pan(x));
          if (Math.hypot(p.x - x, p.z - z) < 2.2) this.hurt(20 * D.scaleDmg(this.threat), null, 'enemy');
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
      if (this.pw.giftT > 0) return;
      if (g.id === 'blaze') {
        this.pw.giftT = 1;
        this.fx.ring(p.x, p.z, 4.4, 0xffb070, 0.45);
        this.near(p.x, p.z, 4.4, (e) => this.hit(e, 0.8, { proc: 1, knock: 1 }));
      } else if (g.id !== 'quick') {
        this.pw.giftT = 4;
        this.pw.ward = this.st.life * 0.25;
        this.fx.ring(p.x, p.z, 1.8, 0xffe9a0, 0.5);
      }
    }
    moon(dt, on) {
      if (!on) {
        if (this.moonM) this.moonM.visible = false;
        return;
      }
      if (!this.moonM) {
        const g = ico(0.42, 1),
          c = new Float32Array(g.attributes.position.count * 3);
        for (let k = 0; k < c.length; k += 3) c.set(g.attributes.position.array[k + 1] > 0.05 ? [0.13, 0.06, 0.34] : [0.03, 0.01, 0.09], k);
        g.setAttribute('color', new T.BufferAttribute(c, 3));
        this.moonM = new T.Mesh(g, pbr());
        this.moonM.castShadow = true;
        this.scene.add(this.moonM);
      }
      const p = this.p,
        w = this.pw,
        m = this.moonM;
      w.moonA += dt * 3.6;
      const x = p.x + Math.sin(w.moonA) * 2.7,
        z = p.z + Math.cos(w.moonA) * 2.7;
      m.visible = true;
      m.position.set(x, 1.15 + Math.sin(w.moonA * 2) * 0.15, z);
      m.rotation.y -= dt * 2;
      if (Math.random() < dt * 14) this.fx.mote(x, 1.1, z, { c: VIOLET, s: 0.4, l: 0.35, vy: 0.2 });
      this.near(x, z, 0.65, (e) => {
        if ((w.moonHit.get(e) || 0) > this.time) return;
        if (w.moonHit.size > 400) w.moonHit.clear();
        w.moonHit.set(e, this.time + 0.6);
        this.hit(e, 0.8, { proc: 1, knock: 3 });
      });
    }
    // what is running on you right now, for the HUD: [{ id, name, n?, t? }]
    buffs() {
      const w = this.pw,
        L = [],
        p = this.p;
      if (!w || !p) return L;
      signatureBuffs(this, L);
      if (p.roar > 0) L.push({ id: 'roar', name: 'Crowd’s Roar', t: p.roar });
      if (this.st.myth.hunger && w.hunger) L.push({ id: 'hunger', name: 'Guest of Honour', n: `+${Math.round(w.hunger * 4)}%` });
      if (w.oath > this.time) L.push({ id: 'oath', name: 'Oath broken', t: w.oath - this.time });
      if (w.gift) L.push({ id: 'gift', name: w.gift.name, t: w.gift.t });
      if (this.st.myth.still && w.still >= 1) L.push({ id: 'still', name: 'Stillwater' });
      if (this.st.myth.husk && w.husk > this.time) L.push({ id: 'husk', name: 'Empty Cuirass mending', t: w.husk - this.time });
      return L;
    }
  };
