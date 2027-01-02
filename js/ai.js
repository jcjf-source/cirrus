// How the creatures of light move, wind up and strike.
import { T, TAU, clamp, lerp, damp, angDiff, rand, tor } from './gfx.js';
import { DANGER } from './fx.js';
import { sfx } from './audio.js';
import * as D from './data.js';
import { orchardAI, poseOrchard } from './orchard_ai.js';
import { shelfAI } from './shelf_ai.js';
import { guardCount } from './shelf.js';
import { lampAI } from './lamplit_ai.js';
import { overhear, stairAI } from './stairway_ai.js';
import { wheel } from './flock.js';
import { bleedTick } from './combat_timing.js';
import { championReach } from './champions.js';
import { advanceChampionTrait, BOLT_COUNT, boltAngle, championTell } from './champion_tells.js';
import { CHASE_RANGE, LOST_AFTER, updateFoeRange } from './foe_range.js';
import { dashHit, dashMark, follow, syncWarning, syncWindup, votaryHalf, votaryReach, wispRadius } from './attack_shapes.js';

// o and r give the offset and radius of the downward blow. s is the
// sweep radius. up/down are wind-up times and rest is recovery.
const GREAT = {
  solarius: { o: 2.7, r: 2.5, s: 4.7, up: 0.82, down: 1.15, rest: 0.95 },
  sentinel: { o: 2.9, r: 3, s: 5.1, up: 1.05, down: 1.15, rest: 1.15 },
  bellbearer: { o: 3, r: 2.9, s: 5.3, up: 1.1, down: 1.2, rest: 1.25 },
};
const CLEAVE = 0.92;
const TOLL = 5.5; // how far the bell carries
// The Candlemother has no ordinary weapon damage. Her beam supplies
// the base for a Radiant nova without enabling on-death weapon effects.
const candleDamage = g => 20 * D.scaleDmg(g.threat);

const SPACE = { wisp: 1.4, choir: 1.9, weaver: 1.9, seraph: 2.2 }; // these like room between them

// Pillars are part of the caster's attack. Interrupted casts leave no
// delayed hits, even if the caster recovers before a beam was due.
function aimPillar(g, e, x, z, r, delay = 0) {
  const mark = g.fx.decal('circle', x, z, { r, dur: e.w + delay });
  syncWindup(e, mark);
  (e.pillars ??= []).push({ x, z, r, delay, mark });
}

function releasePillars(g, e) {
  const pillars = e.pillars, candle = e.kind === 'candle';
  for (const pillar of pillars) {
    const { x, z, r, delay, mark } = pillar;
    const strike = () => {
      if (e.pillars !== pillars) return;
      g.fx.kill(mark);
      if (pillar === pillars.at(-1)) e.pillars = null;
      if (e.dead || e.stun > 0 || e.fear > 0) return;
      g.fx.beam(x, z, candle ? 1.5 : 0.9, candle ? 0xffb27a : 0xffb868, candle ? 0.35 : 0.3);
      g.fx.burst(x, 0.4, z, candle ? 10 : 7, [DANGER, 0xffe0a0], candle ? 6 : 5);
      const dmg = candle ? candleDamage(g) : e.dmg * 1.25;
      g.blow({ kind: e.kind, champion: e.elite?.id }, (a, b) => Math.hypot(a - x, b - z) < r, dmg, 'enemy', e.kind);
    };
    if (delay) syncWarning(g.tasks, mark, strike);
    else strike();
  }
}

export const Ai = (Base) =>
  class extends Base {
    /* ---------- enemies ---------- */
    shoot(x, z, a, v, dmg, r = 0.28, o = {}) {
      if (this.bolts.length < 215 && !this.swatBolt(x, z)) this.bolts.push({ x, z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, dmg, r, l: 4.5, ...o });
    }
    // Flying feathers and returning petals use the same dodge window
    // as a straight shot, even though their paths are animated separately.
    avoidBolt() {
      const p = this.p;
      if (p.dead || this.hero.lift >= 1) return true;
      if (p.act?.id === 'dodge' && p.act.t < 0.18) {
        this.perfect();
        return true;
      }
      return p.inv > 0;
    }
    updateBolts(dt) {
      const p = this.p;
      for (const b of this.bolts) {
        if (b.l <= 0) continue;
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
        if (this.paths?.stops(b, p)) {
          b.l = 0;
          this.fx.sparks(b.x, 1, b.z, 3, [DANGER, 0xffffff], 4);
          continue;
        }
        if (this.swatBolt(b.x, b.z)) {
          b.l = 0;
          continue;
        }
        const y = 1;
        if (Math.hypot(p.x - b.x, p.z - b.z) < b.r + 0.38 && !this.avoidBolt()) {
          this.hurt(b.dmg, { x: b.x - b.vx, z: b.z - b.vz, kind: b.shooter, champion: b.champion, projectile: true }, b.telegraph, b.move);
          b.l = 0;
          this.fx.burst(b.x, y, b.z, 6, [DANGER, 0xffffff], 5);
          continue; // Intercepting a shot also protects the altar behind you.
        }
        if (b.prey?.on && Math.hypot(b.prey.x - b.x, b.prey.z - b.z) < 1.1) {
          this.scar(b.prey, b.dmg);
          b.l = 0;
        }
      }
      this.bolts = this.bolts.filter((b) => b.l > 0);
      const more = this.quills?.filter((q) => !q.it.dead); // feathers on a string are flown by their own move, and only drawn here
      this.quills = more?.length ? more : null;
      this.shots.draw(more?.length ? this.bolts.concat(...more.map((q) => q.list)) : this.bolts, 1, this.time);
    }
    /* ---------- the crowd as a whole ---------- */
    // Turns are taken: each kind of attack has a few tokens, held from the wind-up to the end of the blow.
    tokens() {
      const t = this.threat,
        k = (this.tok ??= {});
      // They may gather during the Tide film. Start each warning only
      // once the player can see and use the controls again.
      if (this.cine?.tide) {
        k.melee = k.shot = k.rush = k.wisp = 0;
        return;
      }
      k.melee = Math.min(6, 3 + (t >> 1));
      k.shot = Math.min(6, 3 + (t >> 1));
      k.rush = t > 2 ? 2 : 1;
      k.wisp = Math.min(9, 5 + t);
      for (const e of this.foes) if (!e.dead && !e.horde && (e.st === 'wind' || e.st === 'charge') && e.job) k[e.job]--;
    }
    may(e, job, gap = 0.2) {
      if (this.tok[job] <= 0 || this.time < (this.nextGo || 0) || e.fear > 0) return false;
      this.tok[job]--;
      this.nextGo = this.time + gap;
      e.job = job;
      return true;
    }
    // who stands where: a ring of melee around you, spears in a rank, singers and mothers behind
    formation() {
      const p = this.p,
        ring = [],
        packs = (this.packs = new Map());
      for (const e of this.foes) {
        if (e.horde || e.labDummy || !this.active(e) || e.kind === 'boss' || e.enter || !e.m.root.visible) continue;
        let k = packs.get(e.pack);
        if (!k) packs.set(e.pack, (k = { all: [], spears: [], choir: [], x: 0, z: 0 }));
        k.all.push(e);
        k.x += e.x;
        k.z += e.z;
        e.rank = null;
        if (e.kind === 'votary' && !e.elite && !e.prey && !(e.stun > 0)) k.spears.push(e);
        else if (e.kind === 'choir' && !(e.broke > 0)) k.choir.push(e);
        else if (e.kind === 'votary' || GREAT[e.kind]) ring.push(e);
      }
      for (const [id, k] of packs) {
        k.x /= k.all.length;
        k.z /= k.all.length;
        if (k.spears.length < 3) ring.push(...k.spears);
        else {
          const cx = k.spears.reduce((a, e) => a + e.x, 0) / k.spears.length,
            cz = k.spears.reduce((a, e) => a + e.z, 0) / k.spears.length,
            f = Math.atan2(cx - p.x, cz - p.z),
            side = (e) => (e.x - p.x) * Math.cos(f) - (e.z - p.z) * Math.sin(f);
          k.spears.sort((a, b) => side(a) - side(b));
          k.spears.forEach((e, i) => {
            const o = (i - (k.spears.length - 1) / 2) * 1.6;
            e.rank = { f, o, id };
          });
        }
        k.choir.sort((a, b) => a.ph - b.ph);
      }
      ring.sort((a, b) => a.pa - b.pa);
      const n = ring.length,
        gap = Math.min(1.3, TAU / Math.max(1, n));
      // spread out from the middle of the group when few, all the way round when many
      let mx = 0,
        mz = 0;
      for (const e of ring) {
        mx += Math.sin(e.pa);
        mz += Math.cos(e.pa);
      }
      const mid = Math.atan2(mx, mz);
      ring.sort((a, b) => angDiff(mid, a.pa) - angDiff(mid, b.pa));
      ring.forEach((e, i) => (e.slot = mid + (i - (n - 1) / 2) * gap));
    }
    // a rank of votaries thrusts as one, a ripple running down the line
    volley(dt) {
      this.lineCd ??= new Map();
      for (const [id, k] of this.packs) {
        if (k.spears.length < 3) continue;
        const c = (this.lineCd.get(id) ?? 1.2) - dt;
        this.lineCd.set(id, c);
        if (c > 0) continue;
        const L = k.spears.filter((e) => !e.dead && e.st === 'chase' && e.rank && e.set && !(e.stun > 0) && !(e.fear > 0));
        if (L.length < 2 || this.tok.melee < 1 || this.time < (this.nextGo || 0)) continue;
        this.lineCd.set(id, 2.9);
        this.nextGo = this.time + 0.7;
        L.forEach((e, i) =>
          this.after(i * 0.09, () => {
            if (e.dead || e.stun > 0 || e.st !== 'chase') return;
            e.job = 'melee';
            e.thrust = true;
            e.m.move = 'thrust';
            e.face = e.pa + Math.PI;
            this.wind(e, 0.82, 'cone', { r: votaryReach(true), half: votaryHalf(true), yaw: e.face, track: follow(e) });
            syncWindup(e, e.tele); // delayed formation, after the regular enemy update
          }),
        );
      }
    }
    // three or more choirlings sing as one voice
    chorus(dt) {
      this.songCd ??= new Map();
      for (const [id, k] of this.packs) {
        // a Prefect counts them in
        if (k.choir.length < 3 || k.all.some((e) => e.kind === 'prefect' && !e.dead)) continue;
        const c = (this.songCd.get(id) ?? 1.4) - dt;
        this.songCd.set(id, c);
        const L = k.choir.filter((e) => !e.dead && e.st === 'chase' && !(e.broke > 0) && !(e.stun > 0) && !(e.fear > 0) && e.pd < 12);
        if (c > 0 || L.length < 3 || this.tok.shot < 1) continue;
        this.songCd.set(id, 3.4);
        sfx('choir');
        L.forEach((e, i) => {
          e.job = 'shot';
          e.song = i;
          this.wind(e, 0.85 + i * 0.16);
          this.warnShot(e);
          this.fx.ring(e.x, e.z, 1.5, 0xffd070, 0.5);
        });
      }
    }
    // ways to make an entrance
    entrance(e, how, delay = 0) {
      const w = this.world,
        q = w.lay.P[e.home ?? e.plat];
      e.st = 'chase';
      e.born = 9;
      e.m.root.scale.setScalar(0.001);
      const n = (e.enter = { how, t: -delay, x1: e.x, z1: e.z, x0: e.x, z0: e.z, y0: 0, dur: 0.6 });
      if (how === 'drop') {
        n.y0 = 15;
        n.dur = 0.55;
      } else if (how === 'rise' || how === 'vault') {
        // up over the rim from the clouds below
        const a = q ? Math.atan2(e.x - q.x, e.z - q.z) : e.face,
          r = q ? q.r + 5 : 5;
        n.x0 = (q ? q.x : e.x) + Math.sin(a) * r;
        n.z0 = (q ? q.z : e.z) + Math.cos(a) * r;
        n.y0 = -7;
        n.dur = how === 'vault' ? 0.8 : rand(0.8, 1.15);
      }
      return e;
    }
    arrive(e, dt) {
      const n = e.enter,
        rt = e.m.root,
        p = this.p;
      n.t += dt;
      e.m.root.visible = n.t > 0;
      if (n.t <= 0) return;
      if (!n.on) {
        n.on = true;
        if (n.how === 'beam') this.fx.beam(e.x, e.z, 0.7 * e.size, 0xffe7a8, 0.7);
        if (n.how === 'drop') this.fx.decal('circle', n.x1, n.z1, { r: 1.5 * e.size, dur: n.dur, c: 0xffc860, a: 0.7 });
      }
      const k = clamp(n.t / n.dur, 0, 1);
      let y = 0;
      if (n.how === 'drop') y = n.y0 * (1 - k * k);
      else if (n.how !== 'beam') y = lerp(n.y0, 0, k) + Math.sin(k * Math.PI) * (n.how === 'vault' ? 6.5 : 5);
      e.x = lerp(n.x0, n.x1, k);
      e.z = lerp(n.z0, n.z1, k);
      e.y = y;
      e.face = Math.atan2(p.x - e.x, p.z - e.z);
      const s = e.size * (n.how === 'beam' ? Math.max(0.05, 1 - (1 - k) ** 3) : Math.min(1, 0.4 + k * 1.2)),
        st = n.how === 'drop' ? 1 + (1 - k) * 0.35 : 1;
      rt.scale.set(s / Math.sqrt(st), s * st, s / Math.sqrt(st));
      rt.position.set(e.x, y, e.z);
      rt.rotation.set(0, e.face, 0);
      e.m.update(this.time + e.ph, dt, n.how === 'vault' ? 1 : 0);
      if (k < 1) return;
      e.enter = null;
      e.born = 0;
      e.y = e.vy = 0;
      e.hx = e.x;
      e.hz = e.z;
      e.sqv = 7;
      e.cd = Math.max(e.cd, rand(0.5, 1.2));
      if (n.how === 'drop' || n.how === 'vault') {
        this.fx.dust(e.x, e.z, 8, 1.1 * e.size);
        this.shake(e.elite ? 0.4 : 0.16);
        sfx('boom', e.elite ? 0.6 : 0.3, this.pan(e.x));
      }
    }
    updateFoes(dt) {
      const p = this.p,
        w = this.world;
      this.updateFallers(dt);
      this.here = w.platformAt(p.x, p.z);
      this.tokens();
      for (const e of this.foes) {
        e.pd = Math.hypot(p.x - e.x, p.z - e.z) || 0.01;
        e.pa = Math.atan2(e.x - p.x, e.z - p.z);
      }
      this.formT = (this.formT || 0) - dt;
      if (this.formT <= 0 || !this.packs) {
        this.formT = 0.3;
        this.formation();
      }
      if (!p.dead) {
        this.volley(dt);
        this.chorus(dt);
      }
      const world = dt;
      const F = this.foes,
        N = F.length;
      for (let i = 0; i < N; i++) {
        const e = F[i];
        dt = world;
        if (e.dead || e.horde) continue;
        const vis = updateFoeRange(this, e);
        e.m.root.visible = vis;
        if (!vis) continue;
        if (e.enter) {
          this.arrive(e, dt);
          continue;
        }
        // Keep the comparison pair at the same depth until the player
        // engages. Their normal idle poses continue under the nameplates.
        if (e.pack === 'court' && this.objective?.comparing) {
          e.sqv = 0;
          e.m.update(this.time + e.ph, dt, 0);
          continue;
        }
        // while the ring is closed, those outside it wait where they are
        if (w.lock && e.pack !== 'boss' && Math.hypot(e.x - w.lock.x, e.z - w.lock.z) > w.lock.r) {
          this.cancel(e);
          e.st = 'idle';
          e.vx = e.vz = 0;
          e.m.root.position.set(e.x, 0, e.z);
          e.m.update(this.time + e.ph, dt, 0);
          continue;
        }
        // struck things stutter for a moment while the rest of the world carries on
        if (e.jolt > 0) {
          e.jolt -= dt;
          if (e.kind !== 'boss' && !e.labDummy) dt *= 0.12;
        }
        const u = e.m.mat.userData.u,
          cue = e.st === 'wind' && e.w < 0.2 && e.kind !== 'boss';
        e.flash = Math.max(0, e.flash - world * 7);
        // the last beat before a blow lands glows crimson: that is when to dodge
        if (cue !== e.cue) {
          e.cue = cue;
          u.uFlashC.value.set(cue ? DANGER : 0xffffff);
        }
        u.uFlash.value = Math.max(e.flash * (e.kind === 'boss' ? 0.11 : 0.6), cue ? 0.55 : e.broke > 0 ? 0.2 + 0.15 * Math.sin(this.time * 14) : 0);
        const blessed = e.emp > 0;
        if (blessed !== !!e.wasBlessed) {
          e.wasBlessed = blessed;
          e.rim ??= u.uRim.value.clone();
          if (blessed) u.uRim.value.set(0xffb030).multiplyScalar(1.5);
          else u.uRim.value.copy(e.rim);
        }
        if (blessed) {
          e.emp -= dt;
          if (Math.random() < dt * 5)
            this.fx.mote(e.x + rand(-0.4, 0.4), rand(0.3, 1.8), e.z + rand(-0.4, 0.4), { c: 0xffd070, vy: 1.6, s: 0.22, l: 0.7 });
        }
        e.vuln -= dt;
        if (e.pz > 0 && (e.pzT -= dt) < 0) e.pz = Math.max(0, e.pz - dt * e.guard * 0.5);
        if (e.bleed > 0 && bleedTick(e, dt)) {
          this.hit(e, this.bleedMul(), { dot: 1, credit: 'bleed' });
          this.fx.drip(e.x, e.m?.h ? Math.min(1.5, e.m.h * 0.55) : 1, e.z, e.r);
          if (e.dead) continue;
        }
        if (e.born > 0) {
          e.born -= dt;
          e.m.root.scale.setScalar(clamp(1 - e.born * 2, 0.05, 1) * e.size);
        }
        // what it is after: you, unless something else has been set for it and you keep your distance
        let gx = p.x,
          gz = p.z,
          d = e.pd;
        if (e.prey) {
          if (e.prey.on && d > 3.4) {
            gx = e.prey.x;
            gz = e.prey.z;
            d = Math.max(0.01, Math.hypot(gx - e.x, gz - e.z) - (e.kind === 'choir' ? 0 : 0.6));
          } else if (!e.prey.on) e.prey = null;
        }
        const air = e.y > 0.05 ? 3 : 8;
        e.vx = damp(e.vx, 0, air, dt);
        e.vz = damp(e.vz, 0, air, dt);
        e.x += e.vx * dt;
        e.z += e.vz * dt;
        let mv = 0,
          turn = 7;
        // round the corner from you in a hall: it walks, and does nothing else until it sees you
        const way = this.paths && e.kind !== 'boss' ? this.track(e, gx, gz, d, dt) : null,
          ang = way ? Math.atan2(way.x - e.x, way.z - e.z) : Math.atan2(gx - e.x, gz - e.z),
          pace = e.emp > 0 ? 1.2 : 1,
          go = (a, v) => {
            e.x += Math.sin(a) * v * pace * dt;
            e.z += Math.cos(a) * v * pace * dt;
            mv = Math.min(1, v / e.d.spd);
          };
        e.t -= dt;
        e.cd -= dt * e.sp * pace;
        if (e.fear > 0) e.fear -= dt;
        // Let bleeds, debuffs and impact poses run on a training dummy.
        // Only its locomotion and decisions are suspended.
        if (e.labDummy) {
          e.st = 'rest';
          e.x = e.hx;
          e.z = e.hz;
          e.vx = e.vz = e.vy = e.y = e.kb = 0;
          e.face = ang;
          e.stun = Math.max(0, e.stun - dt);
        } else if (e.kind === 'boss') this.bossThink(e, dt, d, ang, go);
        else if (e.broke > 0) {
          e.broke -= dt;
          turn = 0;
          e.m.atk = damp(e.m.atk, 0, 6, dt);
          e.sag = 0.32;
          if (Math.random() < dt * 14)
            this.fx.mote(e.x + rand(-0.5, 0.5), rand(0.4, Math.min(3, e.m.h)), e.z + rand(-0.5, 0.5), { c: 0xffb43a, vy: 2.4, s: 0.3, l: 0.7 });
          if ((e.beat = (e.beat || 0) - dt) < 0) {
            e.beat = 0.55;
            this.fx.ring(e.x, e.z, 1.9, 0xb0406f, 0.5);
          }
        } else if (e.stun > 0) {
          e.stun -= dt;
          turn = 0;
          if (Math.random() < dt * 5) this.fx.mote(e.x + rand(-0.4, 0.4), Math.min(3, e.m.h), e.z, { c: 0x9a6bff, vy: 1, s: 0.3 });
        } else if (e.y > 0.6) turn = 0;
        else if (e.st === 'march') {
          turn = 0;
          this.march(e, dt, go);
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
          if (e.pd < (e.sense ?? 10.5) && !p.dead && !way) this.alert(e);
        } else if ((e.pd > CHASE_RANGE && e.leader?.kind !== 'boss') || p.dead || this.lostYou(e, dt)) {
          e.st = 'idle';
          this.cancel(e);
        } else if (e.st === 'rest') {
          if (e.t <= 0) e.st = 'chase';
          e.m.atk = damp(e.m.atk, 0, 7, dt);
          turn = 1.5;
        } else if (e.fear > 0 && e.st === 'chase') go(ang + Math.PI + Math.sin(e.ph) * 0.6, e.d.spd * 0.95);
        else if (way && e.st === 'chase') go(ang, e.d.spd * e.sp * 1.1);
        else this.think(e, dt, d, ang, go);
        if (e.st === 'wind') {
          syncWindup(e, e.tele);
          syncWindup(e, e.crop?.fx);
        }
        if (e.elite && this.active(e)) {
          const cue = advanceChampionTrait(e, dt);
          if (cue === 'volley') {
            const base = e.kind === 'candle' ? candleDamage(this) : e.dmg;
            for (let k = 0; k < BOLT_COUNT; k++) this.shoot(e.x, e.z, boltAngle(k), 5.5, base * 0.5, 0.28, { shooter: e.kind, champion: e.elite.id, move: 'blaze' });
            this.fx.ring(e.x, e.z, 2.4, DANGER, 0.4);
          }
          if (cue) sfx(cue, 1, this.pan(e.x));
          if (championTell(e) === 'blaze') this.fx.volleys.push(e);
        }
        if (e.dead) continue;
        const kv = e.kb > 0 ? Math.hypot(e.vx, e.vz) : 0;
        const rushing = e.kind === 'keeper' && e.st === 'charge';
        if (!rushing && !e.labDummy) this.jostle(e, kv);
        if (e.kb > 0) e.kb -= dt;
        // a champion thrown into the crowd bowls it over
        if (kv > 7.5 && this.mob.length) this.shove(e.x, e.z, e.r + 0.9, 8);
        if (!rushing && !e.labDummy) {
          if (kv > 5.5 && !e.dead) this.crash(e, kv);
          else if (e.st === 'charge' && e.kind !== 'stall') this.gore(e);
          else w.clampPos(e, e.r);
        }
        if (e.dead) continue;
        if (turn && e.st !== 'wind' && e.st !== 'charge' && !e.fix) e.face += angDiff(e.face, ang) * (1 - Math.exp(-turn * dt));
        e.mv = damp(e.mv, mv, 8, dt);
        if (e.y > 0) {
          e.vy -= 24 * dt;
          e.y += e.vy * dt;
          if (e.y <= 0) {
            e.y = 0;
            if (e.vy < -4) this.fx.dust(e.x, e.z, 5, e.r);
            if (e.vy < -6) e.sqv = (e.sqv || 0) + 5;
            e.vy = 0;
          }
        }
        e.sag = damp(e.sag || 0, 0, 3, dt);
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
          cf = Math.cos(e.face),
          jit = e.jolt > 0 ? Math.sin(this.rt * 90) * 0.05 : 0;
        rt.position.set(e.x + jit, e.y || 0, e.z);
        rt.rotation.set(e.tx * sf + e.tz * cf + e.sag, e.face, -(e.tx * cf - e.tz * sf));
        if (!(e.born > 0)) {
          const bs = e.size;
          rt.scale.set(bs * (1 + e.sq * 0.7), bs * (1 - e.sq), bs * (1 + e.sq * 0.7));
        }
        if (orchardAI[e.kind]) poseOrchard(e);
        // The crown hovers only while a Wisp can actually intercept a blow.
        if (e.kind === 'runner') e.m.crowned = !!e.crowned && guardCount(e) > 0;
        e.m.update(this.time + e.ph, dt, e.mv);
      }
    }
    // nobody stands inside anybody else. A method of its own: inside updateFoes every number here became garbage
    jostle(e, kv) {
      const F = this.foes;
      for (let i = 0; i < F.length; i++) {
        const f = F[i];
        if (f !== e && !f.dead && !f.enter && !f.horde) {
          const X = e.x - f.x,
            Z = e.z - f.z,
            m = (e.r + f.r) * (e.kind === f.kind ? SPACE[e.kind] || 0.95 : 0.95);
          if (X > m || X < -m || Z > m || Z < -m) continue;
          const q = X * X + Z * Z;
          if (q < m * m && q > 1e-5) {
            const l = Math.sqrt(q),
              k = (m - l) * 0.5 * (e.kind === 'boss' ? 0 : 1);
            e.x += (X / l) * k;
            e.z += (Z / l) * k;
            // a thrown body takes others with it
            if (kv > 7.5 && !(f.kb > 0) && f.kind !== 'boss' && !f.elite && !f.labDummy) {
              f.vx += e.vx * 0.6;
              f.vz += e.vz * 0.6;
              f.kb = 0.35;
              f.kbSrc = null;
              f.stun = Math.max(f.stun, 0.3);
              this.cancel(f);
            }
          }
        }
      }
    }
    // stranded across a gap: give up after a while and go back to waiting
    lostYou(e, dt) {
      if (this.boss || e.st !== 'chase' || e.pd < 6 || this.here < 0 || this.here === this.world.platformAt(e.x, e.z)) {
        e.far = 0;
        return false;
      }
      e.far = (e.far || 0) + dt;
      if (e.far < LOST_AFTER) return false;
      e.far = 0;
      e.sense = 6;
      return true;
    }
    // the end of being thrown: a tree, a pillar, or nothing at all underfoot
    crash(e, v) {
      const w = this.world,
        x = e.x,
        z = e.z;
      w.clampPos(e, e.r);
      const dx = e.x - x,
        dz = e.z - z,
        l = Math.hypot(dx, dz);
      if (l < 0.015) return;
      const nx = dx / l,
        nz = dz / l;
      if (e.vx * nx + e.vz * nz > -v * 0.35) return; // a glancing touch
      const solid = w.solids.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + e.r * 0.8 + 0.01);
      if (solid) return this.slam(e, nx, nz, true);
      if (w.lock || e.kind === 'boss' || (e.elite && !(e.broke > 0))) return this.slam(e, nx, nz, false);
      this.fell(e, -nx, -nz);
    }
    // a charging hart stops for nothing but a tree
    gore(e) {
      const w = this.world,
        x = e.x,
        z = e.z;
      for (const s of w.solids)
        if (Math.hypot(s.x - x, s.z - z) < s.r + e.r * 0.7) {
          const l = Math.hypot(x - s.x, z - s.z) || 1;
          e.st = 'rest';
          e.t = 1.2;
          e.vx = -Math.sin(e.face) * 12;
          e.vz = -Math.cos(e.face) * 12;
          this.num(e, 'Dazed', 'dot');
          this.shake(0.4);
          this.slam(e, (x - s.x) / l, (z - s.z) / l, true);
          e.stun = Math.max(e.stun, 1.9);
          return;
        }
      w.clampPos(e, e.r, false);
      if (this.mob.length) this.shove(x, z, e.r + 0.8, 9);
      for (const f of this.foes)
        if (f !== e && !f.dead && !f.elite && f.kind !== 'boss' && !f.enter && !f.horde && Math.hypot(f.x - x, f.z - z) < f.r + e.r) {
          const s = Math.sin(e.face) * (f.z - z) - Math.cos(e.face) * (f.x - x) > 0 ? -1 : 1;
          f.vx += Math.cos(e.face) * s * 5;
          f.vz -= Math.sin(e.face) * s * 5;
          if (!(f.y > 0) && f.kind !== 'wisp') {
            f.vy = 5;
            f.y = 0.01;
          }
          f.stun = Math.max(f.stun, 0.5);
          this.cancel(f);
        }
    }
    wind(e, t, kind, o) {
      e.st = 'wind';
      e.w0 = e.w = t / e.sp;
      if (e.prey) e.hitAltar = false;
      if (kind) e.tele = this.fx.decal(kind, e.x, e.z, { dur: e.w, ...o });
      if (kind && this.node?.realm === 'stair') overhear(this, e, kind, o);
      e.hush = sfx('warn_' + (e.d.voice || e.kind), e.w, this.pan(e.x));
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
        S = championReach(e);
      if (e.st === 'wind') {
        e.w -= dt;
        e.m.atk = clamp(1 - e.w / e.w0, 0, 0.98);
      }
      if (orchardAI[e.kind]) return orchardAI[e.kind](this, e, dt, d, ang, go, sp);
      const own = lampAI[e.kind] ?? stairAI[e.kind];
      if (own) return own(this, e, dt, d, ang, go, sp);
      if (shelfAI[e.kind]) return shelfAI[e.kind](this, e, dt, d, ang, go, sp);
      if (e.kind === 'wisp') {
        if (e.leader && wheel(this, e, dt, go)) return;
        if (e.st === 'chase') {
          const turn = e.ph > 4.5 ? 1 : -1;
          if (d < 1.8 && e.cd <= 0 && this.may(e, 'wisp', 0.06)) this.wind(e, e.weak ? 0.62 : 0.58, 'circle', { r: wispRadius(e), track: follow(e) });
          else if (d > 3 + (e.ph % 1.4) || (e.cd <= 0 && this.tok.wisp > 0)) go(ang + Math.sin(this.time * 3 + e.ph) * 0.5, sp);
          else go(ang + turn * (1.35 + (d < 2.2 ? 0.6 : 0)), sp * 0.62); // no turn to take yet, so they wheel around you
        } else if (e.w <= 0) {
          const R = wispRadius(e);
          this.blow(e, (x, z) => Math.hypot(x - e.x, z - e.z) < R, e.dmg, undefined, 'wisp');
          this.fx.burst(e.x, 0.7, e.z, e.weak ? 8 : 16, [DANGER, 0xffd070, 0xffffff], 8);
          this.fx.ring(e.x, e.z, R, DANGER, 0.3);
          e.hp = 0;
          e.spent = true;
          this.slay(e);
        }
      } else if (e.kind === 'choir') {
        if (e.st === 'chase') {
          const k = this.packs.get(e.pack),
            many = k && k.choir.length > 2,
            side = (Math.PI / 2) * (e.ph > 4.5 ? 1 : -1);
          if (d > 8.6) go(ang, sp);
          else if (d < 4.8) go(ang + Math.PI + side * 0.35, sp * 0.95);
          else go(ang + side, sp * 0.42);
          if (!many && e.cd <= 0 && d < 11 && this.may(e, 'shot', 0.35)) {
            e.song = -1;
            this.wind(e, 0.6);
            this.warnShot(e);
          }
        } else if (e.w <= 0) {
          // singing together they weave a narrow pair each; alone, a fan of three
          for (const k of e.elite ? [-0.5, -0.25, 0, 0.25, 0.5] : e.song >= 0 ? [-0.14, 0.14] : [-0.22, 0, 0.22])
            this.shoot(e.x, e.z, ang + k, e.song >= 0 ? 7 : 7.6, e.dmg * (e.emp > 0 ? 1.2 : 1), 0.28, { prey: e.prey?.on ? e.prey : null, telegraph: 'enemy', shooter: e.kind, champion: e.elite?.id, move: 'choir' });
          sfx('bolt');
          e.vx -= Math.sin(ang) * 2.5;
          e.vz -= Math.cos(ang) * 2.5;
          this.land(e, 0.4);
          e.cd = rand(2, 2.8);
        } else e.face += angDiff(e.face, ang) * dt * 6;
      } else if (e.kind === 'votary') {
        if (e.st === 'chase') {
          const strike = () => {
            e.face = ang;
            e.thrust = false;
            e.m.move = 'blow';
            this.wind(e, 0.74, 'cone', { r: votaryReach(false, S), half: votaryHalf(false), yaw: ang, track: follow(e) });
          };
          e.set = false;
          if (e.prey) {
            if (d > 2.2 * S) go(ang, sp);
            else if (e.cd <= 0 && this.may(e, 'melee')) strike();
          } else if (d < 2.9 * S && e.cd <= 0 && this.may(e, 'melee')) strike();
          else {
            // hold your place in the rank or the ring until it is your turn
            const r = e.rank,
              turn = !r && e.cd <= 0 && this.tok.melee > 0,
              R = r ? 4.1 : turn ? 2 * S : 3.7 + (e.ph % 1),
              a = r ? r.f : turn ? e.pa : (e.slot ?? e.pa),
              o = r ? r.o : 0,
              X = p.x + Math.sin(a) * R + Math.cos(a) * o - e.x,
              Z = p.z + Math.cos(a) * R - Math.sin(a) * o - e.z,
              q = Math.hypot(X, Z);
            e.set = q < 1.1;
            if (q > 0.25) {
              let g = Math.atan2(X, Z);
              // walk round you, not through you
              if (d < 3.2 && Math.abs(angDiff(g, ang)) < 0.9) g = ang + (angDiff(ang, g) > 0 ? 1.2 : -1.2);
              go(g, sp * Math.min(1, 0.35 + q * 0.5) * (d > 7 ? 1.25 : 1));
            }
          }
        } else if (e.w <= 0) {
          const R = votaryReach(e.thrust, S),
            H = votaryHalf(e.thrust),
            f = e.face,
            x0 = e.x,
            z0 = e.z;
          if (
            this.blow(
              e,
              (x, z) => Math.hypot(x - x0, z - z0) < R && Math.abs(angDiff(f, Math.atan2(x - x0, z - z0))) < H,
              e.dmg * (e.thrust ? 0.85 : 1), undefined, e.thrust ? 'thrust' : 'slash',
            )
          ) {
            p.vx += Math.sin(f) * 5;
            p.vz += Math.cos(f) * 5;
          }
          this.fx.slash(e.x, 1.1, e.z, e.face, R, e.thrust ? 0.7 : 1.3, 1, { c: 0xff6a5a, c2: 0xffe0a0, dur: 0.2 });
          sfx('swing', 1);
          e.vx += Math.sin(f) * (e.thrust ? 7 : 4);
          e.vz += Math.cos(f) * (e.thrust ? 7 : 4);
          e.m.atk = 1;
          this.land(e, e.thrust ? 0.65 : 0.8);
          e.cd = rand(0.8, 1.5);
        }
      } else if (GREAT[e.kind]) {
        this.heavy(e, dt, d, ang, go, sp, S);
      } else if (e.kind === 'seraph') {
        this.seraph(e, dt, d, ang, go, sp, S);
      } else if (e.kind === 'weaver') {
        if (e.st === 'chase') {
          const side = (Math.PI / 2) * (e.ph > 4.5 ? 1 : -1);
          if (d > 9) go(ang, sp);
          else if (d < 5.4) go(ang + Math.PI + side * 0.3, sp);
          else go(ang + side, sp * 0.4);
          if (e.cd <= 0 && d < 11.5 && this.may(e, 'shot', 0.4)) {
            e.m.move = e.m.move === 'blow' ? 'halo' : 'blow';
            this.wind(e, e.m.move === 'halo' ? 1 : 0.8);
            if (e.m.move === 'halo') {
              // rings of light on the ground, one where you are and the rest where you would run
              const a = Math.atan2(p.vx, p.vz) || ang;
              for (let i = 0; i < (e.elite ? 4 : 3); i++) {
                const r = i ? 2.5 : 0,
                  b = a + (i - 1) * 2.1,
                  x = p.x + Math.sin(b) * r,
                  z = p.z + Math.cos(b) * r;
                aimPillar(this, e, x, z, 1.6, i * 0.16);
              }
            }
          }
        } else if (e.w <= 0) {
          if (e.m.move === 'blow') {
            // one from each hand; they swing out wide and meet where you stand
            for (const k of e.elite ? [-1.1, -0.75, -0.4, 0.4, 0.75, 1.1] : [-0.95, -0.45, 0.45, 0.95])
              this.shoot(e.x, e.z, ang + k, 6.4, e.dmg, 0.3, { curl: (2 * k * 6.4) / Math.max(4, d), l: 3.4, telegraph: 'enemy', shooter: e.kind, champion: e.elite?.id, move: 'weave' });
            sfx('bolt');
          } else if (e.pillars) releasePillars(this, e);
          this.land(e, 0.6);
          e.cd = rand(2.4, 3.3);
        } else e.face += angDiff(e.face, ang) * dt * 6;
      } else if (e.kind === 'hart') {
        if (e.st === 'chase') {
          if (d > 8.5) go(ang, sp);
          else if (d < 5 && e.cd > 0) go(ang + 2.4, sp * 1.1);
          else if (e.cd > 0) go(ang + (Math.PI / 2) * (e.ph > 4.5 ? 1 : -1), sp * 0.6);
          if (e.cd <= 0 && d < 10 && this.may(e, 'rush', 0.5)) {
            e.face = ang;
            // e.again belongs to Second Verse and suppresses repeat loot.
            e.returnRush = !!e.elite;
            this.windRush(e, 0.95, 13, 24);
          }
        } else if (e.st === 'wind') {
          if (Math.random() < dt * 12) this.fx.dust(e.x - Math.sin(e.face), e.z - Math.cos(e.face), 2, 0.5); // pawing the ground
          if (e.w > 0) return;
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
          if (!e.hitP && this.blow(e, (x, z) => dashHit(e, x, z), e.dmg, undefined, 'rush')) {
            e.hitP = true;
            const s = Math.sin(e.face) * (p.z - e.z) - Math.cos(e.face) * (p.x - e.x) > 0 ? -1 : 1;
            p.vx += Math.sin(e.face) * 9 + Math.cos(e.face) * s * 7;
            p.vz += Math.cos(e.face) * 9 - Math.sin(e.face) * s * 7;
          }
          if (e.run > 13) {
            if (e.returnRush) {
              // champions wheel round and come straight back
              e.returnRush = false;
              e.face = ang;
              this.windRush(e, 0.7, 13, 24);
              return;
            }
            this.land(e, 1.15);
            e.cd = rand(1.8, 3);
          }
        }
      } else if (e.kind === 'candle') {
        const k = this.packs.get(e.pack),
          mate = k && k.all.find((f) => f !== e && !f.dead && f.kind !== 'candle');
        if (e.st === 'chase') {
          if (d < 6) go(ang + Math.PI, sp * 1.1);
          else if (mate) {
            // keep the congregation between herself and you
            const a = Math.atan2(k.x - p.x, k.z - p.z),
              R = Math.max(7, Math.hypot(k.x - p.x, k.z - p.z) + 2.4),
              X = p.x + Math.sin(a) * R - e.x,
              Z = p.z + Math.cos(a) * R - e.z;
            if (Math.hypot(X, Z) > 1.2) go(Math.atan2(X, Z), sp);
          }
          if (e.cd <= 0) {
            if (mate) {
              this.wind(e, 1.1);
              this.fx.ring(e.x, e.z, 3, 0xffd070, 1);
              for (const f of k.all) if (f !== e && !f.dead && f.kind !== 'candle') this.thread(e, f, e.w0);
            } else if (d < 10) {
              this.wind(e, 0.95);
              aimPillar(this, e, p.x, p.z, 2.3);
            }
          }
        } else if (e.w <= 0) {
          if (e.pillars) releasePillars(this, e);
          else {
            this.near(e.x, e.z, 10, (f) => {
              if (f.kind !== 'candle' && f.kind !== 'boss' && !f.labDummy && !f.enter) {
                // The blessing still heals, but a Broken champion cannot
                // regain its shield before the execution window closes.
                if (!(f.broke > 0)) f.shield = Math.max(f.shield, Math.min(f.max * 0.35, 90 * D.scaleHp(this.threat) * (this.labScale ?? 1)));
                f.hp = Math.min(f.max, f.hp + f.max * 0.08);
                f.emp = 6;
                if (!f.weak) this.fx.burst(f.x, 1, f.z, 6, [0xffd070, 0xffffff], 3, { vy: 3 });
              }
            });
            this.tip('candle', 'The Candlemother feeds the others. Snuff her first');
            sfx('choir');
          }
          this.land(e, 0.6);
          e.cd = 4.2;
        }
      }
    }
    // Glass from every wing, in two fans, the second between the first; or down along the spear.
    seraph(e, dt, d, ang, go, sp, S) {
      if (e.st === 'chase') {
        const side = (Math.PI / 2) * (e.ph > 4.5 ? 1 : -1),
          dive = (e.turns || 0) % 2 === 1;
        if (d > 8.4) go(ang, sp * 1.15);
        else if (d < 4.6) go(ang + Math.PI + side * 0.45, sp);
        else go(ang + side, sp * 0.55);
        if (e.cd > 0 || d > 10.5) return;
        if (dive && this.may(e, 'rush', 0.5)) {
          e.face = ang;
          e.m.move = 'charge';
          this.windRush(e, 0.95, 11, 23);
        } else if (!dive && this.may(e, 'shot', 0.4)) {
          e.m.move = 'blow';
          this.wind(e, 0.95);
        } else return;
        e.turns = (e.turns || 0) + 1;
      } else if (e.st === 'charge') this.dash(e, dt, 23, 11, 0.95);
      else if (e.w > 0) {
        if (e.m.move === 'blow') e.face += angDiff(e.face, ang) * dt * 6;
      } else if (e.m.move === 'charge') this.away(e);
      else {
        const f = e.face,
          fan = (n, wide, v) => {
            if (e.dead) return;
            for (let i = 0; i < n; i++) this.shoot(e.x, e.z, f + (i / (n - 1) - 0.5) * wide, v, e.dmg * 0.8, 0.27, { l: 2.6, telegraph: 'enemy', shooter: e.kind, champion: e.elite?.id, move: 'seraph' });
            sfx('bolt');
          };
        fan(e.elite ? 9 : 7, 1.9, 7.4);
        // An interrupt can still stop the second fan. Already airborne
        // projectiles continue on their original paths.
        e.secondFan = fan;
        this.after(0.3, () => {
          if (e.secondFan !== fan) return;
          e.secondFan = null;
          fan(e.elite ? 8 : 6, 1.55, 6.6);
        });
        this.fx.burst(e.x, 1.9, e.z, 14, [0xff9a2c, 0xc8301c, 0x7a3aa8], 6);
        this.land(e, 0.75);
        e.cd = rand(1.5, 2.3);
      }
    }
    windRush(e, t, length, speed) {
      e.rushLane = dashMark(e, length, speed);
      this.wind(e, t, 'line', e.rushLane);
    }
    // a run that has been shown on the ground, and is now let go
    away(e) {
      this.fx.kill(e.tele);
      e.tele = null;
      e.st = 'charge';
      e.run = 0;
      e.hitP = false;
      e.m.atk = 1;
      sfx('heavy');
    }
    dash(e, dt, v, len, rest) {
      const p = this.p;
      e.run += v * dt;
      e.x += Math.sin(e.face) * v * dt;
      e.z += Math.cos(e.face) * v * dt;
      this.fx.mote(e.x, 0.3, e.z, { c: 0xffe2b0, s: 0.7, l: 0.4, vy: 1 });
      if (!e.hitP && this.blow(e, (x, z) => dashHit(e, x, z), e.dmg, undefined, 'rush')) {
        e.hitP = true;
        p.vx += Math.sin(e.face) * 9;
        p.vz += Math.cos(e.face) * 9;
      }
      if (e.run > len) {
        this.land(e, rest);
        e.cd = rand(1.4, 2.2);
      }
    }
    // The Sentinel, the Champion and the Bellbearer: slow, and worth getting out of the way of.
    heavy(e, dt, d, ang, go, sp, S) {
      const p = this.p,
        G = GREAT[e.kind],
        sol = e.kind === 'solarius',
        bell = e.kind === 'bellbearer',
        // a blow that lands on a spot rather than sweeping round
        slam = (t) => {
          e.face = ang;
          e.m.move = 'slam';
          this.wind(e, t);
          e.sx = e.x + Math.sin(ang) * G.o * S;
          e.sz = e.z + Math.cos(ang) * G.o * S;
          e.tele = this.fx.decal('circle', e.sx, e.sz, { r: G.r * S, dur: e.w });
        },
        sweep = (t) => {
          e.face = ang;
          e.m.move = 'blow';
          this.wind(e, t, 'cone', { r: G.s * S, half: CLEAVE, yaw: ang, track: follow(e) });
        },
        // he plants his feet and rings what he carries: all round him, so there is only away
        toll = () => {
          e.m.move = 'toll';
          this.wind(e, 1.5, 'circle', { r: TOLL * S, track: follow(e) });
        };
      if (e.st === 'chase') {
        const near = 3.3 * S;
        if (e.cd <= 0 && sol && d > 5 && d < 11 && (e.turns || 0) % 2 === 0 && this.may(e, 'rush', 0.5)) {
          e.turns = (e.turns || 0) + 1;
          e.face = ang;
          e.m.move = 'charge';
          this.windRush(e, 0.95, 9, 19);
        } else if (e.cd <= 0 && d < near && this.may(e, 'melee')) {
          const n = (e.turns = (e.turns || 0) + 1);
          e.combo = sol ? 1 : 0;
          if (bell && n % 3 === 0) toll();
          else if (sol || n % 2) sweep(G.up);
          else slam(G.down);
        } else {
          // closes in when it is his turn, and circles at a distance when it is not
          const turn = e.cd <= 0 && this.tok.melee > 0,
            R = turn ? 2.4 * S : 4.6,
            a = turn ? e.pa : (e.slot ?? e.pa),
            X = p.x + Math.sin(a) * R - e.x,
            Z = p.z + Math.cos(a) * R - e.z,
            q = Math.hypot(X, Z);
          if (q > 0.3) {
            let g = Math.atan2(X, Z);
            if (d < 3.6 && Math.abs(angDiff(g, ang)) < 0.9) g = ang + (angDiff(ang, g) > 0 ? 1.2 : -1.2);
            go(g, sp * Math.min(1, 0.35 + q * 0.4) * (d > 7 ? 1.3 : 1));
          }
        }
      } else if (e.st === 'charge') this.dash(e, dt, 19, 9, 0.9);
      else if (e.w <= 0) {
        const f = e.face;
        if (e.m.move === 'charge') return this.away(e);
        if (e.m.move === 'toll') {
          const R = TOLL * S,
            x0 = e.x,
            z0 = e.z;
          if (this.blow(e, (x, z) => Math.hypot(x - x0, z - z0) < R, e.dmg * 0.9, undefined, 'toll')) {
            const a = Math.atan2(p.x - x0, p.z - z0);
            p.vx += Math.sin(a) * 11;
            p.vz += Math.cos(a) * 11;
          }
          for (let i = 0; i < 3; i++) this.after(i * 0.13, () => this.fx.ring(x0, z0, R * (1 - i * 0.22), i ? 0xffd9a0 : 0xffb858, 0.55));
          this.fx.dust(x0, z0, 14, 2.4);
          this.shake(0.5);
          sfx('toll', 1, this.pan(x0));
        } else if (e.m.move === 'slam') {
          const x = e.sx,
            z = e.sz,
            R = G.r * S;
          if (this.blow(e, (a, b) => Math.hypot(a - x, b - z) < R, e.dmg * 1.15, undefined, 'slam')) {
            p.vx += Math.sin(f) * 7;
            p.vz += Math.cos(f) * 7;
          }
          this.fx.ring(x, z, R, 0xffd9a0, 0.4);
          this.fx.dust(x, z, 12, 1.6);
          this.fx.burst(x, 0.3, z, 12, [0xfff0d0, 0xd9c6a4], 6);
          this.shake(0.35);
          sfx('boom', 0.6, this.pan(x));
        } else {
          const R = G.s * S,
            x0 = e.x,
            z0 = e.z;
          if (this.blow(e, (x, z) => Math.hypot(x - x0, z - z0) < R && Math.abs(angDiff(f, Math.atan2(x - x0, z - z0))) < CLEAVE, e.dmg, undefined, 'cleave')) {
            p.vx += Math.sin(f) * 7;
            p.vz += Math.cos(f) * 7;
          }
          this.fx.slash(e.x, 1.3, e.z, f, R, 1.7, 1, { c: 0xff6a5a, c2: 0xffe0a0, dur: 0.24 });
          sfx('heavy');
          e.vx += Math.sin(f) * 4;
          e.vz += Math.cos(f) * 4;
        }
        e.m.atk = 1;
        this.fx.kill(e.tele);
        e.tele = null;
        if (e.combo > 0 && d < 6.5) {
          // the Champion follows through
          e.combo--;
          slam(0.78);
          return;
        }
        this.land(e, e.m.move === 'toll' ? 1.6 : G.rest);
        e.cd = rand(1.2, 2);
      }
    }
    // light running from a Candlemother to whoever she is feeding
    thread(a, b, dur) {
      if (b.m.swarm) return;
      let n = 0;
      this.tasks.push((dt) => {
        dur -= dt;
        n += dt * 26;
        while (n > 1) {
          n--;
          const k = Math.random();
          this.fx.mote(lerp(a.x, b.x, k), 1.3 + Math.sin(k * Math.PI) * 0.7, lerp(a.z, b.z, k), {
            c: 0xffd070,
            s: 0.24,
            l: 0.35,
            vx: (b.x - a.x) * 0.8,
            vz: (b.z - a.z) * 0.8,
          });
        }
        return dur > 0 && !a.dead && !b.dead && a.st === 'wind';
      });
    }
    warnShot(e, from = 0.4, growth = 0.8) {
      // A fixed ring disappears inside a champion's torso. Let the
      // opening loop clear the body while keeping its stroke narrow.
      const height = e.elite ? e.m.h * e.size * 0.56 : 2;
      e.tele = this.fx.add(this.halo(e), e.w0, (t, m) => {
        m.position.set(e.x, (e.y || 0) + height, e.z);
        const scale = from + t * growth;
        m.scale.setScalar(e.elite ? (scale + 0.5) * e.size : scale);
      });
    }
    halo(e) {
      const m = new T.Mesh(tor(0.5, e.elite ? 0.03 : 0.05, 24), new T.MeshBasicMaterial({ color: DANGER }));
      m.rotation.x = 1.57;
      return m;
    }
  };
