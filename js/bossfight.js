// The fight with the Kindly Light.
import { T, TAU, clamp, lerp, damp, angDiff, rand, pick, cone, box } from './gfx.js';
import { DANGER } from './fx.js';
import { sfx, setMood } from './audio.js';
import * as D from './data.js';

export const BossFight = (Base) =>
  class extends Base {
    /* ---------- the Kindly Light ---------- */
    bossStart(B) {
      const w = this.world,
        e = this.spawn('boss', B.x, B.z - 6, this.bossAt, 'boss');
      e.st = 'boss';
      e.face = 0;
      e.phase = 1;
      e.next = 4.6;
      e.i = 0;
      e.immune = true;
      e.B = B;
      e.max = e.hp = e.max * (this.s.first ? 0.82 : 1);
      this.boss = e;
      w.lock = { x: B.x, z: B.z, r: B.r };
      setMood(2);
      sfx('choir');
      e.desc = 2.1;
      this.p.act = null;
      this.hero.stop();
      const q = this.cam.aspect < 1 ? 1.15 : 1;
      this.film(
        4.1,
        (k) => {
          const u = k * k * (3 - 2 * k);
          return [e.x + lerp(-5.5, 3.5, u) * q, lerp(1.2, 4.3, u), e.z + lerp(9.5, 8, u) * q, e.x, lerp(3.2, 4, u) + (e.y || 0) * 0.45, e.z];
        },
        0.7,
        0.8,
      );
      this.cine.lock = true;
      this.ui.say('Little shadow. You came all this way to be forgiven.');
      const m = new T.Mesh(new T.CylinderGeometry(B.r + 0.4, B.r + 0.4, 3.4, 60, 1, true), this.fx.beamMat(0xffb58a, 0.5));
      m.position.set(B.x, 1.7, B.z);
      this.wall?.removeFromParent();
      this.wall = m;
      w.g.add(m);
      this.after(3.9, () => {
        e.immune = false;
      });
      for (let k = 0; k < 4; k++) this.after(k * 0.3, () => this.fx.ring(e.x, e.z, 3 + k * 2.5, 0xffd98a, 0.8));
    }
    boomQuiet(x, z, r) {
      this.fx.ring(x, z, r, 0xffd98a, 0.7);
      this.fx.dust(x, z, 20, r * 0.8, 0xfff0d8);
      this.post.wave(x, 0, z, 1.6, this.cam);
      this.buzz(35);
    }
    bossThink(e, dt, d, ang, go) {
      const p = this.p,
        B = e.B;
      if (e.desc > 0) {
        e.desc -= dt;
        const k = Math.max(0, e.desc / 2.1);
        e.y = 11 * k * k;
        e.vy = 0;
        e.m.atk = k;
        if (Math.random() < 0.7)
          this.fx.mote(e.x + rand(-2, 2), e.y + rand(0, 5), e.z + rand(-1, 1), { c: 0xffe2a0, vy: 1.5, s: rand(0.15, 0.4), l: 1.2, drag: 1 });
        if (e.desc <= 0) {
          e.y = 0;
          this.shake(0.8);
          this.boomQuiet(e.x, e.z, 5);
          sfx('land');
        }
        return;
      }
      e.next -= dt;
      e.m.atk = damp(e.m.atk, e.cast > 0 ? 1 : 0, 6, dt);
      e.cast = (e.cast || 0) - dt;
      if (p.dead) return;
      if (!e.fix && e.cast <= 0 && d > 6) go(ang, e.d.spd * e.sp * (e.phase > 1 ? 1.25 : 1));
      if (e.phase === 1 && e.hp < e.max * 0.5) {
        e.phase = 2;
        setMood(2, { phase: 2 });
        e.immune = true;
        e.next = 3.4;
        {
          const q = this.cam.aspect < 1 ? 1.45 : 1,
            s = e.face;
          this.film(
            2.7,
            (k) => [e.x + Math.sin(s + 0.5 - k * 0.5) * 6.6 * q, 3.4 + k * 0.6, e.z + Math.cos(s + 0.5 - k * 0.5) * 6.6 * q, e.x, 4.1, e.z],
            0.3,
            0.7,
          );
          this.cine.lock = true;
        }
        e.i = 0;
        e.cast = 3;
        e.shield = 0;
        this.bolts = [];
        this.ui.say('You see me now? Good. Then see EVERYTHING.');
        sfx('shatter');
        sfx('big');
        this.shake(1);
        this.freeze = 0.14;
        this.after(0.5, () => {
          e.m.broken = 0.001;
          this.fx.shards(e.x, 4.2, e.z, 40, [0xffffff, 0xffd98a, 0xffe9e0], 9);
          this.fx.beam(e.x, e.z, 2.5, 0xffa04a, 1.2, 22);
          for (let k = 0; k < 24; k++) this.shoot(e.x, e.z, (k / 24) * TAU, 6, e.dmg * 0.6);
        });
        this.after(2.4, () => {
          e.immune = false;
        });
        return;
      }
      if (e.next > 0) return;
      const seq =
        e.phase === 1
          ? ['spears', 'sweep', 'rings', 'summon', 'spears', 'charge']
          : ['judge', 'beam', 'spiral', 'sweep', 'spears', 'summon', 'charge'];
      const a = seq[e.i++ % seq.length],
        q = 1 / e.sp,
        alive = (f) => () => {
          if (this.boss === e && !e.dead) f();
        },
        dm = e.dmg;
      if (a === 'spears') {
        e.cast = 1.6;
        const n = e.phase === 1 ? 6 : 10;
        for (let k = 0; k < n; k++)
          this.after(
            k * 0.24 * q,
            alive(() => {
              const x = p.x + this.in.mx * 1.6 + (k % 3 ? rand(-1.6, 1.6) : 0),
                z = p.z + this.in.my * 1.6 + (k % 3 ? rand(-1.6, 1.6) : 0),
                r = 2.1,
                t = 0.95 * q;
              this.fx.decal('circle', x, z, { r, dur: t });
              this.after(
                t,
                alive(() => {
                  this.fx.beam(x, z, 1.3, 0xffd98a, 0.35);
                  this.fx.burst(x, 0.4, z, 9, [DANGER, 0xffe0a0, 0xffffff], 7);
                  this.shake(0.2);
                  sfx('boom');
                  if (Math.hypot(p.x - x, p.z - z) < r + 0.2) this.hurt(dm);
                }),
              );
            }),
          );
        e.next = (n * 0.24 + 1.5) * q;
      }
      if (a === 'sweep') {
        e.cast = 2.3;
        e.fix = true;
        const one = (t0, s) =>
          this.after(
            t0,
            alive(() => {
              e.face = Math.atan2(p.x - e.x, p.z - e.z);
              const f = e.face,
                t = 0.95 * q;
              this.fx.decal('cone', e.x, e.z, { r: 9, half: 1, yaw: f, dur: t });
              sfx('warn', t);
              this.after(
                t,
                alive(() => {
                  this.fx.slash(e.x, 1.2, e.z, f, 9, 2.1, s, { c: 0xff6a4a, c2: 0xfff0b0, dur: 0.3 });
                  sfx('heavy');
                  this.shake(0.4);
                  if (Math.hypot(p.x - e.x, p.z - e.z) < 9.3 && Math.abs(angDiff(f, Math.atan2(p.x - e.x, p.z - e.z))) < 1.05) this.hurt(dm * 1.25);
                }),
              );
            }),
          );
        one(0, 1);
        one(1.15 * q, -1);
        if (e.phase > 1) one(2.3 * q, 1);
        this.after((e.phase > 1 ? 3.4 : 2.3) * q, () => {
          e.fix = false;
        });
        e.next = (e.phase > 1 ? 4.2 : 3.4) * q;
      }
      if (a === 'rings') {
        e.cast = 2;
        for (let k = 0; k < 3; k++)
          this.after(
            (0.5 + k * 0.75) * q,
            alive(() => {
              const n = 20,
                off = k * 0.16,
                gap = rand(n) | 0;
              for (let j = 0; j < n; j++) if ((j + n - gap) % n > 2) this.shoot(e.x, e.z, off + (j / n) * TAU, 6.2, dm * 0.55, 0.32);
              this.fx.ring(e.x, e.z, 3, DANGER, 0.4);
              sfx('bolt');
            }),
          );
        e.next = 3.6 * q;
      }
      if (a === 'spiral') {
        e.cast = 3.4;
        e.fix = true;
        let l = 3.2,
          k = 0,
          tk = 0;
        const dir = Math.random() < 0.5 ? 1 : -1;
        this.tasks.push((q2) => {
          if (this.boss !== e || e.dead) return false;
          l -= q2;
          tk -= q2;
          if (tk <= 0) {
            tk = 0.11;
            k++;
            for (let j = 0; j < 4; j++) this.shoot(e.x, e.z, dir * k * 0.17 + (j * TAU) / 4, 6.4, dm * 0.5, 0.3);
            if (k % 3 === 0) sfx('bolt');
          }
          if (l <= 0) e.fix = false;
          return l > 0;
        });
        e.next = 4.6 * q;
      }
      if (a === 'summon') {
        e.cast = 1;
        this.ui.say(pick(['Sing for them, my dears.', 'My children never leave me.', 'Come, little ones. Come and help.']));
        sfx('choir');
        const L = e.phase === 1 ? ['wisp', 'wisp', 'wisp', 'choir'] : ['wisp', 'wisp', 'wisp', 'choir', 'votary'];
        if (this.foes.length < 9)
          L.forEach((k, j) => {
            const f = (j / L.length) * TAU + rand(1),
              x = B.x + Math.sin(f) * 9,
              z = B.z + Math.cos(f) * 9;
            this.fx.beam(x, z, 0.8, 0xffe7a8, 0.6);
            this.spawn(k, x, z, this.bossAt, 'boss', false, true);
          });
        e.next = 2.8 * q;
      }
      if (a === 'charge') {
        e.cast = 1.5;
        e.fix = true;
        const f = (e.face = Math.atan2(p.x - e.x, p.z - e.z)),
          t = 1.05 * q;
        this.fx.decal('line', e.x, e.z, { len: 15, w: 4, yaw: f, dur: t });
        sfx('warn', t);
        this.after(
          t,
          alive(() => {
            let l = 15,
              done = false;
            sfx('heavy');
            this.tasks.push((q2) => {
              if (e.dead || this.boss !== e) return false;
              const v = Math.min(l, 30 * q2);
              l -= v;
              e.x += Math.sin(f) * v;
              e.z += Math.cos(f) * v;
              this.fx.mote(e.x, 1, e.z, { c: 0xffe0a0, s: 1.6, l: 0.5 });
              if (!done && Math.hypot(p.x - e.x, p.z - e.z) < 2.5) {
                done = true;
                if (this.hurt(dm * 1.2)) {
                  p.vx += Math.cos(f) * 12;
                  p.vz -= Math.sin(f) * 12;
                }
              }
              if (l <= 0) {
                e.fix = false;
                this.shake(0.4);
                this.fx.ring(e.x, e.z, 4, 0xffd98a, 0.4);
                return false;
              }
              return true;
            });
          }),
        );
        e.next = 3 * q;
      }
      if (a === 'beam') {
        e.cast = 4;
        e.fix = true;
        let f = (e.face = Math.atan2(p.x - e.x, p.z - e.z));
        const len = 30,
          t = 1.1 * q;
        this.fx.decal('line', e.x, e.z, { len, w: 2.2, yaw: f, dur: t });
        sfx('warn', t);
        this.after(
          t,
          alive(() => {
            let l = 2.8,
              tk = 0;
            const bm = this.fx.decal('line', e.x, e.z, {
                len,
                w: 2.2,
                yaw: f,
                dur: 2.8,
                solid: 1,
                c: 0xff6a3a,
                track: (mm) => {
                  mm.rotation.y = f;
                },
              }),
              core = new T.Mesh(box(1, 0.7, 1).translate(0, 0, 0.5), new T.MeshBasicMaterial({ color: 0xfff1c0 }));
            core.scale.set(0.9, 1, len);
            core.position.set(e.x, 1.2, e.z);
            this.fx.add(core, 2.8, (z) => {
              core.rotation.y = f;
              core.scale.x = 0.8 + Math.sin(z * 90) * 0.15;
            });
            sfx('big');
            this.tasks.push((q2) => {
              if (this.boss !== e || e.dead) {
                this.fx.kill(bm);
                return false;
              }
              l -= q2;
              tk -= q2;
              f += clamp(angDiff(f, Math.atan2(p.x - e.x, p.z - e.z)), -0.62 * q2 * e.sp, 0.62 * q2 * e.sp);
              e.face = f;
              this.shake(0.15);
              const X = p.x - e.x,
                Z = p.z - e.z,
                al = X * Math.sin(f) + Z * Math.cos(f),
                ac = Math.abs(X * Math.cos(f) - Z * Math.sin(f));
              if (al > 0 && ac < 1.35 && tk <= 0) {
                if (this.hurt(dm * 0.6)) tk = 0.35;
              }
              if (l <= 0) e.fix = false;
              return l > 0;
            });
          }),
        );
        e.next = 5 * q;
      }
      if (a === 'judge') {
        // the whole floor burns; only the dark is safe
        e.cast = 3.4;
        e.fix = true;
        sfx('choir');
        const S = [];
        for (let k = 0; k < 3; k++) {
          const f = rand(1) + (k * TAU) / 3,
            r = rand(5, 10);
          S.push({ x: B.x + Math.sin(f) * r, z: B.z + Math.cos(f) * r });
        }
        const t = 3.1 * q;
        this.fx.decal('circle', B.x, B.z, { r: B.r, dur: t, a: 0.8 });
        for (const s of S) this.fx.pool(s.x, s.z, 2.9, t + 0.7);
        this.ui.toast('Hide in the dark', 2600);
        this.after(
          t,
          alive(() => {
            this.shake(1);
            sfx('big');
            this.ui.flash();
            this.fx.ring(B.x, B.z, B.r, 0xffe0a0, 0.6);
            if (!S.some((s) => Math.hypot(p.x - s.x, p.z - s.z) < 3)) this.hurt(dm * 2.6);
            e.fix = false;
          }),
        );
        e.next = 4.4 * q;
      }
    }
    bossDie(e) {
      const s = this.s;
      this.bossDead = true;
      this.boss = null;
      e.dead = true;
      this.tasks = [];
      this.bolts = [];
      for (const it of this.fx.items) this.fx.kill(it);
      this.slow = 0.3;
      this.freeze = 0.22;
      this.post.kick = 1;
      this.post.wash = 0.4;
      this.buzz(120);
      {
        const q = this.cam.aspect < 1 ? 1.45 : 1,
          s = e.face + 0.7;
        this.film(3.6, (k) => [e.x + Math.sin(s + k * 0.6) * 9 * q, 3 + k * 2.4, e.z + Math.cos(s + k * 0.6) * 9 * q, e.x, 3 - k, e.z], 0.25, 0.9);
        this.cine.lock = true;
      }
      sfx('big');
      sfx('choir');
      setMood(0);
      this.shake(1.1);
      this.ui.say('But… who will keep them warm…');
      for (const f of [...this.foes])
        if (f !== e && f.pack === 'boss') {
          f.hp = 0;
          this.slay(f);
        }
      for (let k = 0; k < 6; k++)
        this.after(k * 0.13, () => {
          this.fx.shards(e.x, 2 + rand(2), e.z, 18, [0xffffff, 0xffd98a, 0xf7c5c5], 9);
          this.fx.burst(e.x, 3, e.z, 16, [0xffd98a, 0xffffff], 9);
          this.shake(0.6);
          sfx('shatter');
        });
      this.after(0.8, () => {
        this.slow = 1;
        this.fx.shatter('boss', e.m.root, 0, 0, 1.7);
        this.fx.sparks(e.x, 3, e.z, 60, [0xffc45a, 0xfff0c0, 0xc7a2ff], 22);
        this.fx.crack(e.x, e.z, 6, 9);
        this.post.wave(e.x, 2, e.z, 2.4, this.cam);
        this.post.wash = 0.5;
        this.shake(1.1);
        e.m.free();
        this.foes = this.foes.filter((f) => f !== e);
        this.fx.beam(e.x, e.z, 3, 0x7a4dff, 1.4, 26);
        this.fx.ring(e.x, e.z, 14, 0x7a4dff, 1);
        this.wall?.removeFromParent();
        this.world.lock = null;
        sfx('big');
        sfx('victory');
        s.clears++;
        s.kills++;
        this.xp(e.d.xp * Math.pow(1.33, s.tier));
        const L = [s.first ? 3 : Math.random() < 0.22 * this.luck() ? 3 : 2, 2, 2, 1, 1];
        L.forEach((r, k) => this.after(0.3 + k * 0.16, () => this.toss(D.makeItem(this.il() + 1, r, r === 2 && k === 1 ? 'sword' : null), e.x, e.z)));
        this.coins(e.x, e.z, 14);
        this.p.flasks = 3;
        this.world.callShip();
        this.after(3.4, () => this.ui.banner('The light is out', 'Your airship is coming alongside. Gather your spoils and board her.'));
        this.save();
      });
    }
  };
