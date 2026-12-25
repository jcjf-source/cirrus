// Dealing and taking damage, the player, and every skill.
import { T, glowMat, toon, Geo, TAU, clamp, lerp, damp, angDiff, rand, pick, at, ico, cone, tor } from './gfx.js';
import { DANGER } from './fx.js';
import { sfx, setMood } from './audio.js';
import * as D from './data.js';

export const Combat = (Base) =>
  class extends Base {
    /* ---------- damage ---------- */
    hit(e, mult, o = {}) {
      if (e.dead || e.immune || e.born > 0.2) return;
      const s = this.st,
        p = this.p;
      let crit = o.crit || (!o.dot && Math.random() < s.crit),
        d = rand(s.min, s.max) * mult * (1 + s.inc + (o.src ? s['s_' + o.src] || 0 : 0));
      if (p.roar > 0) d *= 1.3;
      if (crit) d *= 1.5 + s.critd;
      if (e.vuln > 0) d *= 1.35;
      if (s.execute && e.hp < e.max * 0.3) d *= 1 + s.execute;
      if (s.eclipse && p.hp < s.life / 2) d *= 1.35;
      d = Math.max(1, Math.round(d * this.dealt(e, o)));
      if (e.shield > 0) {
        const a = Math.min(e.shield, d);
        e.shield -= a;
        e.hp -= d - a;
      } else e.hp -= d;
      e.flash = 1;
      this.num(e, d, crit ? 'crit' : o.dot ? 'dot' : '');
      this.alert(e);
      const dx = e.x - p.x,
        dz = e.z - p.z,
        l = Math.hypot(dx, dz) || 1,
        big = e.kind === 'boss',
        kn = (o.knock ?? 4) * (big ? 0 : e.elite ? 0.35 : e.kind === 'hart' ? 0.5 : 1);
      if (!o.dot) {
        e.vx += (dx / l) * kn;
        e.vz += (dz / l) * kn;
        const y = Math.min(1.5, e.m.h * 0.55),
          hx = e.x - (dx / l) * e.r * 0.8,
          hz = e.z - (dz / l) * e.r * 0.8,
          hv = Math.min(1.6, mult) * (crit ? 1.35 : 1);
        this.fx.star(hx, y, hz, (big ? 3 : 1.75) * (0.7 + hv * 0.35), crit ? 0xffe28a : 0xe6d4ff);
        this.fx.sparks(
          hx,
          y,
          hz,
          crit ? 12 : 6,
          crit ? [0xffe28a, 0xffffff, this.hero.edge] : [this.hero.edge, 0xffffff],
          crit ? 17 : 12,
          dx / l,
          dz / l,
        );
        this.fx.shards(e.x, y, e.z, crit ? 5 : 2, [0xffffff, 0xffd98a], 4, (dx / l) * 3, (dz / l) * 3);
        sfx(crit ? 'crit' : 'hit', hv, this.pan(e.x));
        e.kx = (e.kx || 0) + (dx / l) * 5.5 * hv * (big ? 0.12 : e.elite ? 0.5 : 1);
        e.kz = (e.kz || 0) + (dz / l) * 5.5 * hv * (big ? 0.12 : e.elite ? 0.5 : 1);
        e.sqv = (e.sqv || 0) + (big ? 1 : 4) * hv;
        if (o.lift && !big && !e.elite && e.kind !== 'wisp') {
          e.vy = Math.max(e.vy || 0, o.lift);
          e.y = Math.max(e.y || 0, 0.01);
          e.stun = Math.max(e.stun, 0.55);
          this.cancel(e);
        }
        this.camKick(dx / l, dz / l, crit ? 0.22 : 0.08);
        this.freeze = Math.max(this.freeze, o.src === 'whirl' ? (crit ? 0.03 : 0.012) : crit ? 0.085 : mult > 1.5 ? 0.075 : 0.045);
        this.shake(crit ? 0.34 : 0.16);
        if (crit) this.post.kick = Math.max(this.post.kick, 0.5);
        if (s.loh) this.heal(s.loh, 1);
        if (p.roar > 0 && this.s.mods.roar === 'blood') this.heal(d * 0.06 + 2, 1);
      }
      if (o.stun && !big) {
        e.stun = Math.max(e.stun, o.stun * (e.elite ? 0.5 : 1));
        this.cancel(e);
      } else if (!o.dot && !e.elite && ['wisp', 'choir', 'votary', 'candle'].includes(e.kind) && mult >= 1.4) {
        e.stun = Math.max(e.stun, 0.3);
        this.cancel(e);
      }
      this.onHit(e, d, crit, o);
      if (e.hp <= 0 && !e.dead) this.slay(e);
      return d;
    }
    heal(v, quiet) {
      const p = this.p;
      if (p.dead) return;
      p.hp = Math.min(this.st.life, p.hp + v);
      if (!quiet) this.num({ x: p.x, z: p.z }, '+' + Math.round(v), 'heal');
    }
    cancel(e) {
      if (e.tele) {
        this.fx.kill(e.tele);
        e.tele = null;
      }
      if (e.st === 'wind' || e.st === 'charge') {
        e.st = 'chase';
        e.cd = 1;
      }
      e.m.atk = 0;
    }
    alert(e) {
      if (e.st !== 'idle') return;
      for (const f of this.foes)
        if (f.pack === e.pack && f.st === 'idle') {
          f.st = 'chase';
          f.cd = rand(0.2, 1.2);
        }
    }
    slay(e) {
      e.dead = true;
      this.cancel(e);
      if (e.beam) {
        e.beam.removeFromParent();
        e.beam = null;
      }
      const p = this.p,
        s = this.s,
        w = e.kind === 'boss';
      if (w) return this.bossDie(e);
      s.kills++;
      sfx('shatter');
      const y = Math.min(1.4, e.m.h * 0.5),
        n = e.elite ? 26 : e.kind === 'wisp' ? 6 : 13,
        dx = e.x - p.x,
        dz = e.z - p.z,
        l = Math.hypot(dx, dz) || 1;
      this.fx.shatter(e.kind, e.m.root, dx / l, dz / l, e.elite ? 1.35 : 1);
      this.fx.shards(e.x, y, e.z, n >> 2, [0xffffff, 0xffe9d8, 0xffd070], 6, (dx / l) * 5, (dz / l) * 5);
      this.fx.sparks(e.x, y, e.z, e.elite ? 22 : 9, [0xffc45a, 0xfff0c0], 13);
      for (let i = 0; i < (e.elite ? 12 : 4); i++)
        this.fx.mote(e.x + rand(-0.4, 0.4), y + rand(-0.4, 0.6), e.z + rand(-0.4, 0.4), {
          vy: rand(1.5, 3.5),
          c: 0xffdf9a,
          s: rand(0.12, 0.3),
          l: rand(0.8, 1.6),
          drag: 1,
        });
      const last = !this.foes.some((f) => f !== e && !f.dead && f.pack === e.pack);
      if (e.elite || (last && e.pack !== 'd' && e.kind !== 'wisp' && !this.boss)) this.finish(e);
      if (e.elite) {
        this.shake(0.6);
        this.freeze = 0.12;
        this.fx.ring(e.x, e.z, 6, 0xffd070, 0.6);
        this.fx.crack(e.x, e.z, 2.4);
        this.post.wave(e.x, 1, e.z, 1, this.cam);
        sfx('boom');
      }
      e.m.free();
      this.foes = this.foes.filter((f) => f !== e);
      this.xp(e.d.xp * (e.elite ? 5 : 1) * D.scaleXp(s.tier));
      this.drop(e);
      this.onSlay(e);
      if (this.st.killheal) this.heal(this.st.life * this.st.killheal, 1);
      p.um = Math.min(100, p.um + 2);
      p.sip += (e.elite ? 6 : 1) * (1 + (this.st.sipx || 0));
      if (p.sip >= 12) {
        p.sip -= 12;
        if (p.flasks < 3) {
          p.flasks++;
          this.ui.toast('Duskwater refilled');
        }
      }
      if (this.st.myth.crown && p.cds.night > 0) p.cds.night -= 1;
      if (this.st.myth.heart && !e.chainKill) {
        const x = e.x,
          z = e.z;
        this.after(0.12, () => {
          this.fx.ring(x, z, 3.2, 0x9a6bff, 0.4);
          this.fx.burst(x, 1, z, 12, [0x2a0f66, 0x9a6bff], 7);
          this.near(x, z, 3, (f) => {
            f.chainKill = true;
            this.hit(f, 0.9, { knock: 5 });
            if (!f.dead) f.chainKill = false;
          });
        });
      }
      if (!this.foes.some((f) => f.plat === e.plat) && !this.cleared[e.plat]) {
        this.cleared[e.plat] = 1;
        if (this.world.lay.P[e.plat].kind !== 'dock') {
          this.ui.toast('The light here is out');
          p.flasks = Math.min(3, p.flasks + 1);
        }
      }
    }
    xp(v) {
      const s = this.s;
      s.xp += v;
      while (s.xp >= D.xpFor(s.lvl) && s.lvl < 40) {
        s.xp -= D.xpFor(s.lvl);
        s.lvl++;
        s.pts++;
        this.stats();
        this.p.hp = this.st.life;
        sfx('level');
        this.fx.ring(this.p.x, this.p.z, 6, 0x9a6bff, 0.8);
        this.fx.beam(this.p.x, this.p.z, 1.2, 0x7a4dff, 0.9);
        this.fx.burst(this.p.x, 1, this.p.z, 26, [0x9a6bff, 0xffffff, 0x2a0f66], 8, { vy: 5 });
        const k = D.ORDER.find((q) => D.SKILLS[q].lvl === s.lvl);
        this.ui.level(s.lvl, k);
      }
    }
    hurt(d, src, kind) {
      const p = this.p;
      if (p.dead || p.inv > 0 || this.mode !== 'play') return false;
      if (this.slip()) return false;
      const s = this.st;
      d *= 1 - s.armour / (s.armour + D.armourAt(this.s.tier));
      if (p.act?.id === 'whirl' && s.stormeye) d *= 0.8;
      if (s.eclipse && p.hp < s.life / 2) d *= 0.8;
      if (p.act?.id === 'leap') d *= 0.5;
      d = this.taken(d);
      d = Math.max(1, Math.round(d));
      p.hp -= d;
      this.num({ x: p.x, z: p.z }, '-' + d, 'hurt');
      this.hero.mat.userData.u.uFlashC.value.set(DANGER);
      this.hero.mat.userData.u.uFlash.value = 0.8;
      this.shake(0.5);
      this.freeze = Math.max(this.freeze, 0.04);
      this.post.kick = Math.max(this.post.kick, 0.6);
      this.buzz(25);
      sfx('hurt');
      this.ui.hurt();
      this.onHurt(d);
      if (p.hp <= 0 && !this.cheat()) this.die();
      return true;
    }
    die() {
      const p = this.p;
      p.hp = 0;
      p.dead = 1;
      p.act = null;
      this.hero.stop();
      this.slow = 0.25;
      sfx('death');
      this.fx.burst(p.x, 1, p.z, 40, [0x1a0b3d, 0x7a4dff, 0xc7a2ff], 7, { vy: 4, l: 1.4 });
      this.after(0.55, () => {
        this.slow = 1;
        this.mode = 'dead';
        this.ui.died();
      });
    }
    revive() {
      const p = this.p,
        L = this.world.lay;
      this.bolts = [];
      if (this.boss) {
        const b = this.boss;
        this.boss = null;
        this.world.lock = null;
        b.dead = true;
        this.cancel(b);
        b.m.free();
        this.fx.clear();
        this.tasks = [];
        this.foes = this.foes.filter((f) => (f !== b && f.pack !== 'boss') || (f.m.free(), false));
        this.seen[this.bossAt] = 0;
        setMood(0);
      }
      p.x = this.check.x;
      p.z = this.check.z;
      p.hp = this.st.life;
      p.um = 50;
      p.dead = 0;
      p.inv = 2;
      p.flasks = 3;
      p.act = null;
      p.cds = {};
      for (const f of this.foes) {
        this.cancel(f);
        f.x = f.hx;
        f.z = f.hz;
        f.st = 'idle';
        f.hp = Math.max(f.hp, f.max * 0.5);
      }
      this.hero.root.visible = true;
      this.mode = 'play';
      this.slow = 1;
      this.fx.beam(p.x, p.z, 1.3, 0x7a4dff, 0.8);
    }

    /* ---------- player ---------- */
    can(id) {
      const p = this.p,
        k = D.SKILLS[id];
      if (this.s.lvl < k.lvl) return 'lvl';
      if (id === 'leap' && this.s.mods.leap === 'twice' ? p.leaps < 1 : p.cds[id] > 0) return 'cd';
      if (!this.canPay(id)) return this.st.blood ? 'hp' : 'um';
      return '';
    }
    press(id) {
      if (this.mode !== 'play' || !this.p || this.p.dead) return;
      this.p.buf = id;
      this.p.bufT = 0.28;
    }
    flask() {
      const p = this.p;
      if (p && this.st.myth.oath) return this.drinkOath();
      if (!p || p.dead || p.flasks < 1 || p.drink > 0 || p.hp >= this.st.life) return sfx('deny');
      p.flasks--;
      p.drink = 0.7;
      sfx('drink');
      this.num({ x: p.x, z: p.z }, 'Duskwater', 'heal');
    }
    startDodge() {
      const p = this.p,
        max = this.st.motion ? 2 : 1;
      p.dodges = Math.min(p.dodges, max);
      if (p.dodges < 1 || p.act?.id === 'leap') return false;
      p.dodges--;
      const i = this.in,
        m = Math.hypot(i.mx, i.my) > 0.2,
        a = m ? Math.atan2(i.mx, i.my) : this.hero.face;
      p.act = { id: 'dodge', t: 0, dur: 0.44, a };
      p.inv = Math.max(p.inv, 0.38);
      this.hero.face = a;
      this.hero.spin = 0;
      this.hero.play('roll', 0.44);
      sfx('dodge');
      p.sure = !!this.st.motion;
      this.onDodge();
      this.fx.burst(p.x, 0.3, p.z, 7, [0xffffff, 0xd9c6ff], 4, { s: 0.5 });
      if (this.st.myth.wing) {
        const x = p.x,
          z = p.z;
        this.fx.pool(x, z, 1.6, 0.6);
        this.after(0.5, () => {
          this.boom(x, z, 3, 1.6, { src: null });
        });
      }
      return true;
    }
    boom(x, z, r, mult, o = {}) {
      this.fx.ring(x, z, r, o.c || 0x7a4dff, 0.45);
      this.fx.burst(x, 0.5, z, 14, [0x2a0f66, 0x9a6bff, 0xffffff], r * 2.6);
      for (let i = 0; i < r * 2.2; i++) {
        const a = rand(TAU),
          d = rand(0.2, 0.9) * r;
        this.fx.spike(x + Math.sin(a) * d, z + Math.cos(a) * d, 0.55, d * 0.02);
      }
      this.near(x, z, r, (e) => this.hit(e, mult, { knock: 6, lift: mult > 2 ? 6.5 : 0, ...o }));
      this.fx.crack(x, z, r * 0.95);
      this.fx.dust(x, z, 12, r * 0.75);
      this.post.wave(x, 0.5, z, Math.min(1.4, r * 0.26), this.cam);
      this.punch(-0.5);
      this.shake(0.45);
      sfx('boom', 1, this.pan(x));
    }
    start(id) {
      const p = this.p,
        h = this.hero,
        s = this.st,
        sp = (1 + s.aspd) * (p.roar > 0 ? 1.2 : 1),
        k = D.SKILLS[id];
      if (id === 'attack') {
        const n = p.comboT > 0 ? p.combo : 0;
        h.face = this.aim();
        const dur = (n === 2 ? 0.66 : 0.5) / sp;
        p.act = { id, n, t: 0, dur, at: n === 2 ? 0.53 : 0.4, fired: false };
        h.play('swing' + n, dur);
        p.combo = (n + 1) % 3;
        p.comboT = dur + 0.55;
        {
          const near = this.foes.some((e) => !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < e.r + 1.25);
          const v = near ? 0.8 : n === 2 ? 5.5 : 3.6;
          p.vx += Math.sin(h.face) * v;
          p.vz += Math.cos(h.face) * v;
        }
        const t = this.target(5.5);
        if (t && this.in.touch) {
          const d = Math.hypot(t.x - p.x, t.z - p.z) - t.r;
          if (d > 1.7) {
            p.vx += Math.sin(h.face) * Math.min(9, (d - 1.2) * 4.5);
            p.vz += Math.cos(h.face) * Math.min(9, (d - 1.2) * 4.5);
          }
        }
        return;
      }
      const why = this.can(id);
      if (why) {
        if (p.denyT !== id + why) {
          p.denyT = id + why;
          sfx('deny');
          this.ui.deny(id, why);
          this.after(0.5, () => {
            p.denyT = null;
          });
        }
        p.buf = null;
        return;
      }
      if (id !== 'whirl') {
        this.pay(id);
        if (id === 'leap' && this.s.mods.leap === 'twice') {
          p.leaps--;
        } else p.cds[id] = this.cdOf(id);
      }
      h.spin = 0;
      if (id !== 'roar') h.face = this.aim();
      if (id === 'fissure') {
        p.act = { id, t: 0, dur: 0.56 / sp, at: 0.52 };
        h.play('slam', 0.56 / sp);
        sfx('heavy');
      }
      if (id === 'whirl') {
        p.act = { id, t: 0, dur: 1e9, tick: 0, n: 0, spun: 0 };
        h.play('spin', 1e9);
      }
      if (id === 'leap') {
        let tx, tz;
        const R = 9,
          i = this.in,
          t = this.target(R + 1);
        if (!i.touch && i.ground) {
          tx = i.ground.x;
          tz = i.ground.z;
        } else if (t) {
          tx = t.x - Math.sin(h.face) * 0.8;
          tz = t.z - Math.cos(h.face) * 0.8;
        } else {
          tx = p.x + Math.sin(h.face) * 7;
          tz = p.z + Math.cos(h.face) * 7;
        }
        const d = Math.hypot(tx - p.x, tz - p.z),
          q = Math.min(1, R / (d || 1)),
          g = this.world.clampPos({ x: p.x + (tx - p.x) * q, z: p.z + (tz - p.z) * q });
        p.act = { id, t: 0, dur: 0.72, x0: p.x, z0: p.z, x1: g.x, z1: g.z };
        h.play('leap', 0.78);
        p.inv = Math.max(p.inv, 0.55);
        sfx('swing', 1);
        this.fx.burst(p.x, 0.2, p.z, 10, [0xffffff, 0xd9c6ff], 5, { s: 0.5 });
      }
      if (id === 'chain') {
        p.act = { id, t: 0, dur: 0.5, at: 0.42 };
        h.play('throw', 0.5);
      }
      if (id === 'roar') {
        p.act = { id, t: 0, dur: 0.62, at: 0.42 };
        h.play('roar', 0.62);
      }
      if (id === 'night') {
        p.act = { id, t: 0, dur: 0.7, at: 0.5 };
        h.play('night', 0.7);
        p.inv = Math.max(p.inv, 0.5);
      }
      this.onSkill(id);
    }
    fire(a) {
      const p = this.p,
        h = this.hero,
        s = this.st,
        f = h.face,
        ar = 1 + s.area,
        md = this.s.mods[a.id],
        sx = Math.sin(f),
        sz = Math.cos(f);
      if (a.id === 'attack') {
        let n = 0;
        const crit = p.sure;
        p.sure = false;
        const rg = 3.5 * Math.sqrt(ar);
        if (a.n < 2) {
          sfx('swing', a.n);
          this.fx.slash(p.x + sx * 0.2, 1.05, p.z + sz * 0.2, f, rg, 3.1, a.n ? 1 : -1, { c2: h.edge, tilt: a.n ? 0.12 : -0.12 });
          this.near(p.x, p.z, rg - 0.3, (e) => {
            if (Math.abs(angDiff(f, Math.atan2(e.x - p.x, e.z - p.z))) < 1.45 || Math.hypot(e.x - p.x, e.z - p.z) < e.r + 0.7) {
              this.hit(e, 1, { crit, sw: 1 });
              n++;
            }
          });
        } else {
          sfx('heavy');
          const x = p.x + sx * 2.1,
            z = p.z + sz * 2.1,
            r = 2.35 * Math.sqrt(ar);
          this.fx.ring(x, z, r + 0.4, 0x5a35c8, 0.35);
          for (let i = 0; i < 6; i++) this.fx.spike(x + rand(-1, 1) * r * 0.6, z + rand(-1, 1) * r * 0.6, 0.5, i * 0.012);
          this.shake(0.42);
          this.fx.crack(x, z, r * 0.9);
          this.fx.dust(x, z, 9, r * 0.7);
          this.post.wave(x, 0.3, z, 0.55, this.cam);
          this.camKick(sx, sz, 0.3);
          this.near(x, z, r, (e) => {
            this.hit(e, 1.75, { crit, knock: 8, lift: 4.6, sw: 1.75 });
            n++;
          });
          sfx('boom', 0.55);
          if (s.myth.daybreak) this.fissure(f, 0.5);
        }
        if (n) p.um = Math.min(100, p.um + (9 + Math.min(4, n - 1) * 2.5) * (1 + s.gain));
      }
      if (a.id === 'fissure') {
        const go = (m) => {
          for (const d of md === 'fork' ? [-0.42, 0, 0.42] : [0]) this.fissure(f + d, m * (md === 'fork' ? 0.65 : 1), p.x, p.z);
        };
        go(1);
        if (md === 'after') {
          const x = p.x,
            z = p.z;
          this.after(0.6, () => this.fissure(f, 0.7, x, z));
        }
      }
      if (a.id === 'chain') this.chain(f, md);
      if (a.id === 'roar') {
        sfx('roar');
        p.roar = 8 * (1 + s.roard);
        p.um = Math.min(100, p.um + 40);
        this.shake(0.6);
        for (let i = 0; i < 3; i++) this.after(i * 0.1, () => this.fx.ring(p.x, p.z, 5 + i * 2.4, i % 2 ? 0xc7a2ff : 0x4a1c9a, 0.55));
        this.near(p.x, p.z, 8, (e) => {
          this.alert(e);
          if (e.kind !== 'boss') {
            e.stun = Math.max(e.stun, 0.45);
            this.cancel(e);
          }
          if (md === 'dread') {
            e.vuln = 8;
            this.num(e, 'Dread', 'dot');
          }
        });
      }
      if (a.id === 'night') {
        const i = this.in,
          t = this.target(12);
        let x, z;
        if (!i.touch && i.ground) {
          const d = Math.hypot(i.ground.x - p.x, i.ground.z - p.z),
            q = Math.min(1, 11 / (d || 1));
          x = p.x + (i.ground.x - p.x) * q;
          z = p.z + (i.ground.z - p.z) * q;
        } else if (t) {
          x = t.x;
          z = t.z;
        } else {
          x = p.x + sx * 5;
          z = p.z + sz * 5;
        }
        if (md === 'rain') {
          const L = this.foes.filter((e) => !e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 13).sort(() => Math.random() - 0.5);
          for (let k = 0; k < 7; k++)
            this.after(k * 0.13, () => {
              const e = L[k % (L.length || 1)],
                q = e && !e.dead ? e : { x: x + rand(-4, 4), z: z + rand(-4, 4) };
              this.skySword(q.x + rand(-0.5, 0.5), q.z + rand(-0.5, 0.5), 2.4, 3 * ar ** 0.5, 2.7, 0.32);
            });
        } else if (md === 'hole') {
          this.fx.pool(x, z, 6.4 * ar, 1.7);
          let l = 1.05;
          this.tasks.push((dt) => {
            l -= dt;
            this.near(x, z, 9 * ar, (e) => {
              if (e.kind === 'boss') return;
              const dx = x - e.x,
                dz = z - e.z,
                d = Math.hypot(dx, dz) || 1,
                v = Math.min(d, 9 * dt * (e.elite ? 0.5 : 1));
              e.x += (dx / d) * v;
              e.z += (dz / d) * v;
              e.stun = Math.max(e.stun, 0.1);
              this.alert(e);
            });
            return l > 0;
          });
          this.after(0.75, () => this.skySword(x, z, 6, 5.6 * ar, 9.5, 0.5));
        } else {
          this.fx.pool(x, z, 5.4 * ar, 1.1);
          this.skySword(x, z, 6, 5.4 * ar, 9, 0.6);
        }
      }
      this.onFire(a);
    }
    skySword(x, z, size, r, mult, fall) {
      const g = new T.Group();
      for (const c of this.hero.sword.children) {
        const m = new T.Mesh(c.geometry, c.material.type === 'MeshBasicMaterial' ? glowMat(1.15) : toon());
        g.add(m);
      }
      g.rotation.set(Math.PI, rand(TAU), 0.12);
      g.scale.setScalar(size);
      const stay = size > 4 && this.s.mods.night === 'stand' ? 5.6 : 0,
        dur = fall + 0.75 + stay;
      let done = false;
      this.fx.add(g, dur, (t) => {
        const s = t * dur,
          k = clamp(s / fall, 0, 1);
        g.position.set(
          x,
          2 * size +
            (1 - k ** 3) * 38 -
            0.3 * size -
            Math.max(0, s - fall - 0.45 - stay) * size * 5 -
            (stay ? clamp((s - fall - 0.3) * 2, 0, 1) * size * 1.05 : 0),
          z,
        );
        if (k >= 1 && !done) {
          done = true;
          const big = size > 4;
          this.boom(x, z, r, mult, { src: 'night', knock: big ? 12 : 5, stun: big ? 1 : 0.3 });
          if (big) {
            this.onNight(x, z, r, mult);
            this.shake(1.1);
            this.freeze = 0.13;
            this.post.kick = 1;
            this.post.wash = 0.14;
            this.post.wave(x, 0, z, 2, this.cam);
            this.fx.dust(x, z, 22, r);
            sfx('big');
            this.fx.ring(x, z, r * 1.5, 0xc7a2ff, 0.7);
            this.fx.beam(x, z, r * 0.5, 0x4a1c9a, 0.5, 18);
            this.fx.shards(x, 0.5, z, 26, [0x2c2350, 0x7a5fd0, 0xb8a4f0], 12);
          }
        }
      });
    }
    fissure(f, mult, x = this.p.x, z = this.p.z) {
      const sx = Math.sin(f),
        sz = Math.cos(f),
        L = 10 * (1 + this.st.area),
        hit = new Set();
      let d = 0.8,
        n = 0;
      sfx('boom');
      this.shake(0.38);
      this.tasks.push((dt) => {
        d += 30 * dt;
        while (n < d) {
          const X = x + sx * n,
            Z = z + sz * n;
          if (n > 0.8) {
            this.fx.spike(X + rand(-0.4, 0.4), Z + rand(-0.4, 0.4), lerp(0.8, 1.35, n / L));
            this.fx.spike(X + rand(-0.8, 0.8), Z + rand(-0.8, 0.8), 0.55);
            if (Math.random() < 0.5) this.fx.burst(X, 0.4, Z, 2, [0x9a6bff, 0x2a0f66], 4);
          }
          n += 0.48;
        }
        this.near(x + sx * d, z + sz * d, 1.35 * (1 + this.st.area), (e) => {
          if (!hit.has(e)) {
            hit.add(e);
            this.hit(e, D.SKILLS.fissure.mult * mult, { src: 'fissure', knock: 5, lift: 5.4 });
          }
        });
        return d < L;
      });
    }
    chain(f, md) {
      const p = this.p,
        round = md === 'round',
        R = (round ? 7 : 9.5) * (1 + this.st.area * 0.5),
        got = [];
      sfx('chain');
      this.near(p.x, p.z, R, (e) => {
        if (round || Math.abs(angDiff(f, Math.atan2(e.x - p.x, e.z - p.z))) < 0.62 || Math.hypot(e.x - p.x, e.z - p.z) < 1.6) got.push(e);
      });
      if (round) {
        this.fx.slash(p.x, 0.9, p.z, f, R, TAU * 0.98, 1, { dur: 0.4, c: 0x120a2a });
      }
      const link = (tx, tz, e) => {
        const g = new Geo();
        for (let i = 0; i < 16; i++)
          g.add(tor(0.13, 0.045, 8), i % 2 ? 0x2c2350 : 0x7a5fd0, { p: [0, 0, (i + 0.5) / 16], r: [i % 2 ? 1.57 : 0, 1.57, 0], s: [0.6, 1, 1] });
        const m = new T.Mesh(g.build(), toon()),
          hk = new T.Mesh(new Geo().add(cone(0.16, 0.55, 5), [0x7a5fd0, 0xffffff], { r: [1.57, 0, 0] }).build(), m.material),
          w = new T.Group();
        w.add(m, hk);
        this.fx.add(w, 0.42, (t) => {
          const k = t < 0.3 ? t / 0.3 : 1,
            X = e && !e.dead && t > 0.3 ? e.x : lerp(p.x, tx, k),
            Z = e && !e.dead && t > 0.3 ? e.z : lerp(p.z, tz, k),
            d = Math.max(0.1, Math.hypot(X - p.x, Z - p.z)),
            kk = !e && t > 0.3 ? 1 - (t - 0.3) / 0.7 : 1;
          w.position.set(p.x, 1.1, p.z);
          w.rotation.y = Math.atan2(X - p.x, Z - p.z);
          m.scale.set(1, 1, d * kk);
          hk.position.z = d * kk;
        });
      };
      if (!got.length && !round) link(p.x + Math.sin(f) * R, p.z + Math.cos(f) * R);
      got.forEach((e, i) => {
        link(e.x, e.z, e);
        this.after(0.13, () => {
          if (e.dead) return;
          this.hit(e, D.SKILLS.chain.mult, { src: 'chain', knock: 0, stun: 0.8 });
          if (md === 'barbed' && !e.dead) {
            e.bleed = 4;
          }
          this.onCaught(e, md);
          if (e.kind === 'boss' || e.dead) return;
          const a = round ? Math.atan2(e.x - p.x, e.z - p.z) : f + (i - (got.length - 1) / 2) * 0.22;
          let l = 0.2;
          this.tasks.push((dt) => {
            l -= dt;
            const q = 1 - Math.exp(-16 * dt),
              tx = p.x + Math.sin(a) * (1.5 + e.r),
              tz = p.z + Math.cos(a) * (1.5 + e.r);
            e.x += (tx - e.x) * q;
            e.z += (tz - e.z) * q;
            return l > 0 && !e.dead;
          });
        });
      });
    }
    updatePlayer(dt) {
      if (this.cine?.lock) {
        this.lk ??= { mx: 0, my: 0, attack: false, whirl: false, touch: this.in.touch };
        this.p.buf = null;
        this.p.inv = Math.max(this.p.inv, 0.3);
      }
      const p = this.p,
        h = this.hero,
        i = this.cine?.lock ? this.lk : this.in,
        s = this.st,
        w = this.world;
      const ml = Math.min(1, Math.hypot(i.mx, i.my));
      for (const k in p.cds) if (p.cds[k] > 0) p.cds[k] -= dt;
      p.leapT = (p.leapT || 0) + (p.leaps < 2 ? dt : 0);
      if (p.leapT > 5 * (1 - s.cdr)) {
        p.leapT = 0;
        p.leaps++;
      }
      const md = this.st.motion ? 2 : 1;
      if (p.dodges < md) {
        p.dodgeT = (p.dodgeT || 0) + dt * this.dodgeRate();
        if (p.dodgeT > 1.1) {
          p.dodgeT = 0;
          p.dodges++;
        }
      }
      p.inv = Math.max(0, p.inv - dt);
      p.roar = Math.max(0, p.roar - dt);
      p.comboT -= dt;
      p.bufT -= dt;
      if (p.bufT <= 0) p.buf = null;
      if (p.drink > 0) {
        p.drink -= dt;
        this.heal(((s.life * 0.5) / 0.7) * dt * this.flaskMul(), 1);
        if (Math.random() < 0.4) this.fx.mote(p.x + rand(-0.5, 0.5), rand(0.2, 1.5), p.z + rand(-0.5, 0.5), { vy: 2, c: 0x9a6bff, s: 0.3 });
      }
      p.um = Math.min(100, p.um + dt * 2.5);
      if (!s.eclipse && !this.foes.some((e) => e.st !== 'idle')) p.hp = Math.min(s.life, p.hp + dt * s.life * 0.02);
      if (p.roar > 0 && Math.random() < 0.5)
        this.fx.mote(p.x + rand(-0.6, 0.6), rand(0, 1), p.z + rand(-0.6, 0.6), { vy: rand(1.5, 3), c: pick([0x4a1c9a, 0xc7a2ff]), s: 0.35, l: 0.6 });
      h.mat.userData.u.uFlash.value = Math.max(0, h.mat.userData.u.uFlash.value - dt * 5);
      h.mat.userData.u.uRim.value.set(p.roar > 0 ? 0xe0a0ff : 0xb9a2ff).multiplyScalar(p.roar > 0 ? 1.1 : 0.55);
      if (p.dead) {
        h.pose.cr = damp(h.pose.cr, 0.6, 5, dt);
        h.update(dt * 0.2, this.time, 0);
        return;
      }
      let a = p.act,
        spd = 6.1 * (1 + s.ms),
        mv = 1;
      // a dodge cuts through anything; skills cut through a swing that has already landed
      if (p.buf === 'dodge' && a?.id !== 'dodge' && a?.id !== 'arrive' && this.startDodge()) {
        p.buf = null;
        a = p.act;
      }
      if (a) {
        a.t += dt;
        const f = a.t / a.dur;
        if (a.id === 'arrive') {
          mv = 0;
          p.buf = null;
          const k = clamp((a.t - 0.62) / 0.78, 0, 1);
          if (k > 0 && !a.j) {
            a.j = 1;
            h.play('leap', 0.98);
            sfx('heavy');
          }
          p.x = lerp(a.x0, a.x1, k);
          p.z = lerp(a.z0, a.z1, k);
          h.lift = k < 1 ? lerp(1.95, 0, k) + Math.sin(Math.PI * k) * 3.4 : 0;
          if (k >= 1 && !a.fired) {
            a.fired = true;
            this.boom(p.x, p.z, 3.4, 0.4, {});
            this.fx.dust(p.x, p.z, 18, 3.6);
            sfx('land');
            this.shake(0.95);
            this.post.wave(p.x, 0, p.z, 1.8, this.cam);
            this.buzz(40);
            this.after(0.5, () => this.enter(0));
          }
        }
        if (a.at && !a.fired && f >= a.at) {
          a.fired = true;
          this.fire(a);
        }
        if (a.id === 'dodge') {
          mv = 0;
          const v = 13.5 * (1 - f * 0.55);
          p.x += Math.sin(a.a) * v * dt;
          p.z += Math.cos(a.a) * v * dt;
          h.tumble = f * TAU;
          if (Math.random() < 0.6) this.fx.mote(p.x, rand(0.2, 1), p.z, { c: 0x5a35c8, s: 0.6, l: 0.35 });
        } else if (a.id === 'leap') {
          mv = 0;
          const k = clamp(a.t / 0.56, 0, 1);
          p.x = lerp(a.x0, a.x1, k);
          p.z = lerp(a.z0, a.z1, k);
          h.lift = Math.sin(Math.PI * k) * 3.3;
          if (k >= 1 && !a.fired) {
            a.fired = true;
            h.lift = 0;
            const r = 3.5 * (1 + s.area);
            this.boom(p.x, p.z, r, D.SKILLS.leap.mult, { src: 'leap', stun: 1.1, knock: 7 });
            this.onLand();
            this.freeze = 0.05;
            this.shake(0.6);
            if (this.s.mods.leap === 'crater') {
              const x = p.x,
                z = p.z;
              this.fx.pool(x, z, r, 4);
              let l = 4,
                tk = 0;
              this.tasks.push((q) => {
                l -= q;
                tk -= q;
                if (tk <= 0) {
                  tk = 0.5;
                  this.near(x, z, r, (e) => this.hit(e, 0.55, { dot: 1 }));
                }
                return l > 0;
              });
            }
          }
        } else if (a.id === 'whirl') {
          mv = this.worn('storm', 2) ? 1 : 0.82;
          this.pay('whirl', dt);
          a.tick -= dt;
          h.spin += dt * 17 * (1 + s.aspd);
          const grow = s.myth.grasp ? 1 + Math.min(0.6, a.t * 0.16) : 1,
            r = 3.15 * (1 + s.area) * grow;
          if (this.s.mods.whirl === 'pull')
            this.near(p.x, p.z, r + 4, (e) => {
              if (e.kind === 'boss' || (e.kind === 'hart' && e.st === 'charge')) return;
              const dx = p.x - e.x,
                dz = p.z - e.z,
                d = Math.hypot(dx, dz) || 1;
              if (d > 1.7) {
                e.x += (dx / d) * 4.6 * dt;
                e.z += (dz / d) * 4.6 * dt;
              }
            });
          if (a.tick <= 0) {
            a.tick = 0.23 / (1 + s.aspd) / (p.roar > 0 ? 1.2 : 1);
            a.n++;
            sfx('swing', a.n % 3);
            this.fx.slash(p.x, 1, p.z, h.face + h.spin, r, 4.6, 1, { c2: h.edge, dur: 0.26 });
            this.near(p.x, p.z, r, (e) => this.hit(e, D.SKILLS.whirl.mult, { src: 'whirl', knock: this.s.mods.whirl === 'pull' ? 0 : 1.6 }));
            if (this.s.mods.whirl === 'blades' && a.n % 2 === 0) {
              const f0 = rand(TAU);
              for (let k = 0; k < 3; k++) this.blade(f0 + (k * TAU) / 3);
            }
          }
          if ((!i.whirl && a.t > 0.3) || this.spent()) {
            a.dur = 0;
            h.stop();
            h.face += h.spin;
            h.spin = 0;
          }
        } else mv = a.id === 'attack' ? 0.42 : a.id === 'chain' ? 0.5 : 0.15;
        if (a.t >= a.dur) {
          p.act = a = null;
          h.tumble = 0;
          h.lift = 0;
        }
      }
      const busy = a && !(a.id === 'attack' && a.fired && a.t / a.dur > (a.n === 2 ? 0.72 : 0.62));
      let want = p.buf;
      if (!want && i.whirl && (!a || a.id !== 'whirl') && !this.can('whirl')) want = 'whirl';
      if (!want && i.attack) want = 'attack';
      if (
        want &&
        want !== 'dodge' &&
        (!busy || (a.id === 'attack' && want !== 'attack' && (!a.fired || true)) || (a.id === 'whirl' && want !== 'whirl' && want !== 'attack'))
      ) {
        if (a?.id === 'whirl') {
          h.face += h.spin;
          h.spin = 0;
        }
        if (want === 'whirl' && !i.whirl && p.buf !== 'whirl') want = null;
        if (want) {
          this.start(want);
          if (p.buf === want) p.buf = null;
        }
      }
      const vx = i.mx * spd * mv,
        vz = i.my * spd * mv;
      p.vx = damp(p.vx, 0, 9, dt);
      p.vz = damp(p.vz, 0, 9, dt);
      p.x += (vx + p.vx) * dt;
      p.z += (vz + p.vz) * dt;
      if (p.act?.id !== 'leap' && p.act?.id !== 'arrive') w.clampPos(p, 0.5);
      if (p.act?.id !== 'leap' && p.act?.id !== 'dodge')
        for (const e of this.foes) {
          if (e.dead || e.kind === 'wisp') continue;
          const dx = p.x - e.x,
            dz = p.z - e.z,
            d = Math.hypot(dx, dz),
            m = e.r * 0.8 + 0.35;
          if (d < m && d > 0.01) {
            p.x = e.x + (dx / d) * m;
            p.z = e.z + (dz / d) * m;
            w.clampPos(p, 0.5);
          }
        }
      const run = ml * mv;
      if (run > 0.1 && !p.act) h.face += angDiff(h.face, Math.atan2(i.mx, i.my)) * (1 - Math.exp(-14 * dt));
      p.moving = damp(p.moving, p.act?.id === 'dodge' || p.act?.id === 'leap' || p.act?.id === 'arrive' ? 0 : ml * Math.min(1, mv * 1.2), 12, dt);
      const la = Math.atan2(i.mx, i.my) - h.face - h.spin;
      h.root.position.set(p.x, 0, p.z);
      h.update(dt, this.time, p.moving, { x: ml ? Math.sin(la) : 0, z: ml ? Math.cos(la) : 1 });
      const c = h.cname,
        f = h.clip ? h.ct / h.cd : 0;
      this.trail.update(dt, !!h.clip && (c === 'spin' || (/^s(wing|lam)|leap/.test(c) && f > 0.22 && f < 0.75)), h.b, h.t);
      if (p.moving > 0.5 && Math.random() < dt * 9)
        this.fx.mote(p.x + rand(-0.2, 0.2), 0.1, p.z + rand(-0.2, 0.2), { vy: 0.6, c: 0xffffff, s: 0.35, l: 0.4 });
      if (a?.id !== 'arrive' && !(p.act?.id === 'arrive')) this.enter(w.platformAt(p.x, p.z) || (this.seen[0] ? 0 : -1));
      const B = w.lay.P[this.bossAt];
      if (!this.boss && !this.bossDead && Math.hypot(p.x - B.x, p.z - B.z) < B.r - 3) this.bossStart(B);
      if (
        this.chest &&
        !this.chest.open &&
        Math.hypot(p.x - this.chest.x, p.z - this.chest.z) < 2.2 &&
        !this.foes.some((e) => e.plat === this.chest.v && !e.dead)
      )
        this.openChest();
      this.atShip = this.bossDead && Math.hypot(p.x - w.shipAt[0], p.z - w.shipAt[2]) < 7.5;
    }
    blade(f) {
      const p = this.p,
        m = new T.Mesh(new Geo().add(ico(0.3, 0), [0x1a0b3d, 0xb98cff], { s: [2, 0.3, 0.8] }).build(), toon()),
        hit = new Set();
      let x = p.x + Math.sin(f) * 1.5,
        z = p.z + Math.cos(f) * 1.5;
      this.fx.add(m, 0.75, (t, q) => {
        const d = t * 11;
        const X = x + Math.sin(f) * d,
          Z = z + Math.cos(f) * d;
        q.position.set(X, 1, Z);
        q.rotation.y += 0.5;
        this.near(X, Z, 0.7, (e) => {
          if (!hit.has(e)) {
            hit.add(e);
            this.hit(e, 0.7, { src: 'whirl', knock: 2 });
          }
        });
      });
    }
    openChest() {
      const c = this.chest;
      c.open = true;
      this.progress('chests', 1);
      sfx('loot', 2);
      this.fx.beam(c.x, c.z, 0.8, 0xffd24a, 1.1);
      this.fx.burst(c.x, 1, c.z, 30, [0xffd24a, 0xffffff], 7, { vy: 6 });
      let l = 0;
      this.tasks.push((dt) => {
        l += dt;
        c.g.userData.lid.rotation.x = -Math.min(1, l * 4) * 1.9;
        return l < 0.4;
      });
      for (let k = 0; k < 4; k++)
        this.after(0.15 + k * 0.12, () =>
          this.toss(this.make(k === 0 ? (Math.random() < 0.25 ? 3 : 2) : Math.max(1, D.rollRarity(2)), k === 1 ? 'sword' : null), c.x, c.z),
        );
      this.coins(c.x, c.z, 10);
    }
  };
