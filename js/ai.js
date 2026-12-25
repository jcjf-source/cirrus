// How the creatures of light move, wind up and strike.
import { T, TAU, clamp, damp, angDiff, rand, cone, tor } from './gfx.js';
import { DANGER } from './fx.js';
import { sfx } from './audio.js';
import * as D from './data.js';

const O = new T.Object3D();

export const Ai = (Base) =>
  class extends Base {
    /* ---------- enemies ---------- */
    shoot(x, z, a, v, dmg, r = 0.28, o = {}) {
      if (this.bolts.length < 215) this.bolts.push({ x, z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, dmg, r, l: 4.5, ...o });
    }
    updateBolts(dt) {
      const p = this.p;
      let i = 0;
      for (const b of this.bolts) {
        b.l -= dt;
        if (b.curl) {
          const c = Math.cos(b.curl * dt),
            s = Math.sin(b.curl * dt),
            x = b.vx * c - b.vz * s;
          b.vz = b.vx * s + b.vz * c;
          b.vx = x;
        }
        b.x += b.vx * dt;
        b.z += b.vz * dt;
        const y = 1;
        if (Math.hypot(p.x - b.x, p.z - b.z) < b.r + 0.38 && this.hero.lift < 1 && !p.dead) {
          if (p.inv <= 0) {
            this.hurt(b.dmg);
            b.l = 0;
            this.fx.burst(b.x, y, b.z, 6, [DANGER, 0xffffff], 5);
          }
        }
        if (b.l > 0) {
          O.position.set(b.x, y, b.z);
          O.rotation.set(0, 0, 0);
          O.scale.setScalar(b.r * (1.15 + Math.sin(this.time * 20 + i) * 0.1));
          O.updateMatrix();
          this.boltA.setMatrixAt(i, O.matrix);
          O.position.y += b.r * 0.55;
          O.position.z += b.r * 0.45;
          O.scale.setScalar(b.r * 0.6);
          O.updateMatrix();
          this.boltB.setMatrixAt(i, O.matrix);
          i++;
        }
      }
      this.bolts = this.bolts.filter((b) => b.l > 0);
      this.boltA.count = this.boltB.count = i;
      this.boltA.instanceMatrix.needsUpdate = this.boltB.instanceMatrix.needsUpdate = true;
    }
    updateFoes(dt) {
      const p = this.p,
        w = this.world;
      for (const e of [...this.foes]) {
        if (e.dead) continue;
        const dx = p.x - e.x,
          dz = p.z - e.z,
          d = Math.hypot(dx, dz) || 0.01,
          vis = d < (this.in.touch ? 26 : 34) || e.kind === 'boss';
        e.m.root.visible = vis;
        if (!vis) continue;
        e.flash = Math.max(0, e.flash - dt * 7);
        e.m.mat.userData.u.uFlash.value = e.flash * 0.75;
        e.vuln -= dt;
        if (e.bleed > 0) {
          const q = Math.floor(e.bleed * 2);
          e.bleed -= dt;
          if (Math.floor(e.bleed * 2) < q) {
            this.hit(e, 0.375, { dot: 1 });
            if (e.dead) continue;
          }
        }
        if (e.born > 0) {
          e.born -= dt;
          e.m.root.scale.setScalar(clamp(1 - e.born * 2, 0.05, 1) * (e.elite ? 1.32 : 1));
        }
        e.vx = damp(e.vx, 0, 8, dt);
        e.vz = damp(e.vz, 0, 8, dt);
        e.x += e.vx * dt;
        e.z += e.vz * dt;
        let mv = 0,
          turn = 7;
        const ang = Math.atan2(dx, dz),
          sp = e.d.spd * e.sp,
          go = (a, v) => {
            e.x += Math.sin(a) * v * dt;
            e.z += Math.cos(a) * v * dt;
            mv = Math.min(1, v / e.d.spd);
          };
        e.t -= dt;
        e.cd -= dt * e.sp;
        if (e.kind === 'boss') this.bossThink(e, dt, d, ang, go);
        else if (e.stun > 0) {
          e.stun -= dt;
          turn = 0;
          if (Math.random() < dt * 5) this.fx.mote(e.x + rand(-0.4, 0.4), Math.min(3, e.m.h), e.z, { c: 0x9a6bff, vy: 1, s: 0.3 });
        } else if (e.st === 'idle') {
          turn = 0;
          if (e.t < 0) {
            e.t = rand(2, 5);
            e.wa = rand(TAU);
          }
          if (e.t < 1 && e.wa !== undefined && Math.hypot(e.x - e.hx, e.z - e.hz) < 2.5) {
            go(e.wa, 0.7);
            e.face += angDiff(e.face, e.wa) * dt * 3;
          } else if (e.t < 1) e.wa = Math.atan2(e.hx - e.x, e.hz - e.z);
          if (d < 10.5 && !p.dead) this.alert(e);
        } else if (d > 26 || p.dead) {
          e.st = 'idle';
          this.cancel(e);
        } else if (e.st === 'rest') {
          if (e.t <= 0) e.st = 'chase';
          e.m.atk = damp(e.m.atk, 0, 7, dt);
          turn = 1.5;
        } else this.think(e, dt, d, ang, go);
        if (e.elite?.id === 'blaze' && e.st !== 'idle') {
          e.nova = (e.nova ?? 3) - dt;
          if (e.nova < 0) {
            e.nova = 4.5;
            for (let k = 0; k < 10; k++) this.shoot(e.x, e.z, (k / 10) * TAU, 5.5, e.dmg * 0.5);
            this.fx.ring(e.x, e.z, 2.4, DANGER, 0.4);
            sfx('bolt');
          }
        }
        if (e.elite?.id === 'aegis' && e.st !== 'idle') {
          e.wardT = (e.wardT ?? 2) - dt;
          if (e.wardT < 0) {
            e.wardT = 8;
            e.shield = Math.max(e.shield, e.max * 0.22);
          }
        }
        if (e.dead) continue;
        for (const f of this.foes)
          if (f !== e && !f.dead) {
            const X = e.x - f.x,
              Z = e.z - f.z,
              q = X * X + Z * Z,
              m = (e.r + f.r) * 0.95;
            if (q < m * m && q > 1e-5) {
              const l = Math.sqrt(q),
                k = (m - l) * 0.5 * (e.kind === 'boss' ? 0 : 1);
              e.x += (X / l) * k;
              e.z += (Z / l) * k;
            }
          }
        if (e.st !== 'charge') w.clampPos(e, e.r);
        else w.clampPos(e, e.r, false);
        if (turn && e.st !== 'wind' && e.st !== 'charge' && !e.fix) e.face += angDiff(e.face, ang) * (1 - Math.exp(-turn * dt));
        e.mv = damp(e.mv, mv, 8, dt);
        if (e.y > 0) {
          e.vy -= 24 * dt;
          e.y += e.vy * dt;
          if (e.y <= 0) {
            e.y = 0;
            if (e.vy < -4) this.fx.dust(e.x, e.z, 5, e.r);
            e.vy = 0;
          }
        }
        e.tx = e.tx || 0;
        e.tz = e.tz || 0;
        e.kx = (e.kx || 0) + (-150 * e.tx - 11 * (e.kx || 0)) * dt;
        e.kz = (e.kz || 0) + (-150 * e.tz - 11 * (e.kz || 0)) * dt;
        e.tx = clamp(e.tx + e.kx * dt, -0.6, 0.6);
        e.tz = clamp(e.tz + e.kz * dt, -0.6, 0.6);
        e.sq = e.sq || 0;
        e.sqv = (e.sqv || 0) + (-260 * e.sq - 15 * (e.sqv || 0)) * dt;
        e.sq = clamp(e.sq + e.sqv * dt, -0.25, 0.25);
        const rt = e.m.root,
          sf = Math.sin(e.face),
          cf = Math.cos(e.face);
        rt.position.set(e.x, e.y || 0, e.z);
        rt.rotation.set(e.tx * sf + e.tz * cf, e.face, -(e.tx * cf - e.tz * sf));
        if (!(e.born > 0)) {
          const bs = e.elite ? 1.32 : 1;
          rt.scale.set(bs * (1 + e.sq * 0.7), bs * (1 - e.sq), bs * (1 + e.sq * 0.7));
        }
        e.m.update(this.time + e.ph, dt, e.mv);
      }
    }
    wind(e, t, kind, o) {
      e.st = 'wind';
      e.w0 = e.w = t / e.sp;
      if (kind) e.tele = this.fx.decal(kind, e.x, e.z, { dur: e.w, ...o });
      e.hush = sfx('warn_' + e.kind, e.w, this.pan(e.x));
    }
    land(e, t) {
      if (e.tele) {
        this.fx.kill(e.tele);
        e.tele = null;
      }
      e.st = 'rest';
      e.t = t;
    }
    think(e, dt, d, ang, go) {
      const p = this.p,
        sp = e.d.spd * e.sp,
        S = e.elite ? 1.25 : 1;
      if (e.st === 'wind') {
        e.w -= dt;
        e.m.atk = clamp(1 - e.w / e.w0, 0, 0.98);
      }
      if (e.kind === 'wisp') {
        if (e.st === 'chase') {
          go(ang + Math.sin(this.time * 3 + e.ph) * 0.5, sp);
          if (d < 1.7) this.wind(e, 0.62, 'circle', { r: 1.9 });
        } else if (e.w <= 0) {
          if (d < 2.1) this.hurt(e.dmg);
          this.fx.burst(e.x, 0.7, e.z, 16, [DANGER, 0xffd070, 0xffffff], 8);
          this.fx.ring(e.x, e.z, 2, DANGER, 0.3);
          e.hp = 0;
          this.slay(e);
        }
      } else if (e.kind === 'choir') {
        if (e.st === 'chase') {
          if (d > 8) go(ang, sp);
          else if (d < 4.2) go(ang + Math.PI, sp * 0.8);
          else go(ang + (Math.PI / 2) * (e.ph > 4.5 ? 1 : -1), sp * 0.45);
          if (e.cd <= 0 && d < 11) {
            this.wind(e, 0.55);
            this.fx.add(this.halo(e), e.w0, (t) => {});
          }
        } else if (e.w <= 0) {
          for (const k of e.elite ? [-0.5, -0.25, 0, 0.25, 0.5] : [-0.22, 0, 0.22]) this.shoot(e.x, e.z, ang + k, 7.6, e.dmg);
          sfx('bolt');
          this.land(e, 0.35);
          e.cd = rand(2, 2.8);
        } else e.face += angDiff(e.face, ang) * dt * 6;
      } else if (e.kind === 'votary') {
        if (e.st === 'chase') {
          if (d > 2.5 * S) go(ang, sp);
          else if (e.cd <= 0) {
            e.face = ang;
            this.wind(e, 0.78, 'cone', { r: 3.7 * S, half: 0.62, yaw: ang });
          }
        } else if (e.w <= 0) {
          if (d < 3.7 * S + 0.3 && Math.abs(angDiff(e.face, ang)) < 0.7) this.hurt(e.dmg);
          this.fx.slash(e.x, 1.1, e.z, e.face, 3.7 * S, 1.3, 1, { c: 0xff6a5a, c2: 0xffe0a0, dur: 0.2 });
          sfx('swing', 1);
          e.m.atk = 1;
          this.land(e, 0.8);
          e.cd = rand(0.7, 1.3);
        }
      } else if (e.kind === 'hart') {
        if (e.st === 'chase') {
          if (d > 8) go(ang, sp);
          else if (d < 4.5 && e.cd > 0) go(ang + 2.4, sp * 0.9);
          if (e.cd <= 0 && d < 10) {
            e.face = ang;
            this.wind(e, 0.92, 'line', { len: 12, w: 1.9 * S, yaw: ang });
          }
        } else if (e.st === 'wind' && e.w <= 0) {
          this.fx.kill(e.tele);
          e.tele = null;
          e.st = 'charge';
          e.run = 0;
          e.hitP = false;
          sfx('heavy');
        } else if (e.st === 'charge') {
          const v = 24 * dt;
          e.run += v;
          e.x += Math.sin(e.face) * v;
          e.z += Math.cos(e.face) * v;
          this.fx.mote(e.x, 0.3, e.z, { c: 0xffffff, s: 0.8, l: 0.4, vy: 1 });
          if (!e.hitP && Math.hypot(p.x - e.x, p.z - e.z) < e.r + 0.8) {
            e.hitP = true;
            if (this.hurt(e.dmg)) {
              p.vx += Math.sin(e.face) * 13;
              p.vz += Math.cos(e.face) * 13;
            }
          }
          if (e.run > 11) {
            this.land(e, 1.15);
            e.cd = rand(1.6, 2.6);
          }
        }
      } else if (e.kind === 'candle') {
        const mate = this.foes.find((f) => f !== e && f.pack === e.pack && !f.dead && f.kind !== 'candle');
        if (e.st === 'chase') {
          if (d < 7) go(ang + Math.PI, sp);
          else if (mate && Math.hypot(mate.x - e.x, mate.z - e.z) > 6) go(Math.atan2(mate.x - e.x, mate.z - e.z), sp);
          if (e.cd <= 0) {
            if (mate) {
              this.wind(e, 1);
              this.fx.ring(e.x, e.z, 3, 0xffd070, 1);
            } else if (d < 10) {
              const x = p.x,
                z = p.z;
              this.wind(e, 0.95);
              this.fx.decal('circle', x, z, { r: 2.1, dur: 0.95 });
              this.after(0.95, () => {
                this.fx.beam(x, z, 1.5, 0xffb27a, 0.35);
                this.fx.burst(x, 0.4, z, 10, [DANGER, 0xffe0a0], 6);
                if (Math.hypot(p.x - x, p.z - z) < 2.3) this.hurt(16 * D.scaleDmg(this.s.tier));
              });
              e.solo = 1;
            }
          }
        } else if (e.w <= 0) {
          if (!e.solo) {
            this.near(e.x, e.z, 10, (f) => {
              if (f.kind !== 'candle' && f.kind !== 'boss') {
                f.shield = Math.max(f.shield, Math.min(f.max * 0.35, 90 * D.scaleHp(this.s.tier)));
                f.hp = Math.min(f.max, f.hp + f.max * 0.12);
                this.fx.burst(f.x, 1, f.z, 6, [0xffd070, 0xffffff], 3, { vy: 3 });
              }
            });
            sfx('choir');
          }
          e.solo = 0;
          this.land(e, 0.6);
          e.cd = 3.4;
        }
      }
    }
    halo(e) {
      const m = new T.Mesh(tor(0.5, 0.05, 24), new T.MeshBasicMaterial({ color: DANGER }));
      m.position.set(e.x, 2, e.z);
      m.rotation.x = 1.57;
      return m;
    }
  };
