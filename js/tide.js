// The horde: hounds, pilgrims and fledglings by the hundred. They share one light mind instead of having one each:
// they flow round you, climb over each other, take turns to strike, and break in droves. "The Tide" is a whole island of them.
import { T, TAU, lerp, clamp, rand, pick, angDiff } from './gfx.js';
import { DANGER, SPARK } from './fx.js';
import { Horde } from './horde.js';
import { floorAt, onFloor } from './footprint.js';
import { tideGuards } from './sites.js';
import { bleedTick, leaping } from './combat_timing.js';
import { CHASE_RANGE, updateCrowdRange } from './foe_range.js';
import { DIVE, HOUND, PILGRIM, follow, houndHit, laneMark, syncWindup } from './attack_shapes.js';
import { hitSound, sfx, setMood } from './audio.js';
import * as D from './data.js';

const { hypot, sin, cos, atan2, sqrt, exp, min, max, abs, random, PI } = Math,
  MOST = 320, // alive at once, whatever happens
  CELL = 1.1,
  GRID = 64,
  FLY = 1.15, // how high a fledgling flies
  BURSTS = [28, 44, 80], // breaking at once, by quality
  MARKS = [25, 50, 100, 200, 400],
  WORDS = ['Good work', 'They keep coming. Good', 'Somebody will have to sweep', 'The boatmen will hear of this', 'Leave some for the others'],
  cellOf = (x, z) => ((Math.floor(x / CELL) & (GRID - 1)) << 6) | (Math.floor(z / CELL) & (GRID - 1));

export const Tide = (Base) =>
  class extends Base {
    constructor(...a) {
      super(...a);
      this.horde = new Horde(this.scene);
      this.mob = []; // every living member, gathered afresh each frame
      this.head = new Int32Array(GRID * GRID);
      this.link = new Int32Array(512);
      this.husks = []; // struck off their feet: dead already, not yet in pieces
      this.spareHusks = [];
      this.pops = [];
      this.beat = 0;
      this.tide = null;
    }
    build() {
      this.horde.clear();
      this.mob.length = 0;
      this.stood = this.here = 0;
      this.husks.length = this.pops.length = 0;
      this.tide = null;
      this.way = null;
      this.rocks = null;
      super.build();
    }
    /* ---------- making them ---------- */
    isHorde(kind) {
      return !!D.HORDE[kind];
    }
    // one member, with every field an ordinary foe has, so that all of your powers understand it
    imp(kind, x, z, plat, pack) {
      const d = D.HORDE[kind],
        t = this.threat,
        hp = d.hp * D.scaleHp(t) * (this.labScale ?? 1) * (this.omen('tough') ? 1.35 : 1),
        root = { visible: false, position: { x, y: 0, z }, rotation: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 } },
        size = rand(0.86, 1.14);
      return {
        kind,
        d,
        horde: true,
        weak: true,
        // no model of its own: horde.js draws it. "visible: false" also keeps life bars off the crowd
        m: { root, atk: 0, h: d.h, swarm: true, free() {}, update() {} },
        x,
        z,
        y: 0,
        vx: 0,
        vz: 0,
        vy: 0,
        sx: 0, // where its legs are taking it
        sz: 0,
        wx: 0,
        wz: 0,
        hx: x,
        hz: z,
        hp,
        max: hp,
        r: d.r * size,
        size,
        face: rand(TAU),
        st: 'idle',
        t: 0,
        w: 0,
        w0: 1,
        cd: rand(0.5, 2.5),
        stun: 0,
        vuln: 0,
        bleed: 0,
        shield: 0,
        flash: 0,
        fear: 0,
        emp: 0,
        broke: 0,
        guard: 0,
        kb: 0,
        pz: 0,
        jolt: 0,
        leash: 0,
        lift: 0, // standing on others
        dens: 0,
        crowd: 0,
        strike: 0,
        run: 0,
        ph: rand(9),
        go: rand(9), // stride
        side: random() < 0.5 ? 1 : -1,
        tint: random(),
        born: 0,
        enter: null,
        et: 0,
        ed: 1,
        x0: x,
        z0: z,
        y0: 0,
        x1: x,
        z1: z,
        arc: 0,
        on: -2, // island it stands on, -1 for a bridge
        last: plat,
        plat,
        home: plat,
        pack,
        prey: null,
        elite: null,
        name: d.name,
        dmg: d.dmg * D.scaleDmg(t) * (this.omen('glare') ? 1.25 : 1),
        sp: this.omen('swift') ? 1.2 : 1,
        xpk: 1,
        dead: false,
        pd: 99,
        pa: 0,
        far: 0,
      };
    }
    spawn(kind, x, z, plat, pack, elite, alert) {
      if (!this.isHorde(kind)) return super.spawn(kind, x, z, plat, pack, elite, alert);
      const e = this.imp(kind, x, z, plat, pack);
      this.world.clampPos(e, e.r);
      if (alert) {
        e.st = 'chase';
        e.born = 0.4;
      }
      this.foes.push(e);
      return e;
    }
    // everyone who is not one of the horde
    folk() {
      let n = 0;
      for (const e of this.foes) if (!e.horde && !e.dead) n++;
      return n;
    }
    // Calls up n of a kind around a spot. how: 'pop' (where they stand), 'rim' (over the edge), 'sky' (out of the air), 'idle' (already there, asleep).
    // Also in o: plat, pack, r (how widely), prey, over (seconds until the last of them), any of the fields above in o.set.
    flock(kind, n, x, z, o = {}) {
      const w = this.world,
        plat = o.plat ?? max(0, w.platformAt(x, z)),
        home = o.home ?? plat,
        P = w.lay.P[home] || w.lock,
        pack = o.pack ?? 'flock' + (this.packN = (this.packN || 0) + 1),
        how = o.how ?? 'pop',
        R = o.r ?? 1.5 + sqrt(n) * 0.5,
        out = [];
      n = min(n, MOST - this.mob.length);
      for (let i = 0; i < n; i++) {
        // a sunflower, shaken: even without looking drawn up
        const a = i * 2.39996 + rand(-0.4, 0.4),
          d = sqrt((i + 0.5) / n) * R,
          e = this.imp(kind, x + sin(a) * d, z + cos(a) * d, plat, pack);
        e.home = e.last = home;
        w.clampPos(e, e.r + 0.5);
        e.hx = e.x;
        e.hz = e.z;
        if (o.prey) e.prey = o.prey;
        if (o.set) Object.assign(e, o.set);
        if (how !== 'idle') {
          e.st = 'chase';
          this.come(e, how, P, (o.over ?? 0.8) * (i / n) + rand(0.1));
        }
        this.foes.push(e);
        out.push(e);
      }
      return out;
    }
    come(e, how, P, delay = 0) {
      e.x1 = e.x;
      e.z1 = e.z;
      e.et = -delay;
      e.enter = how;
      e.born = 9;
      if (how === 'pop') {
        e.x0 = e.x;
        e.z0 = e.z;
        e.y0 = -0.9;
        e.ed = 0.35;
        e.arc = 0.9;
        return;
      }
      const a = atan2(e.x - P.x, e.z - P.z) + rand(-0.12, 0.12),
        sky = how === 'sky' || e.kind === 'fledge',
        r = P.r + (sky ? rand(9, 14) : rand(1.2, 2.6));
      e.x0 = P.x + sin(a) * r;
      e.z0 = P.z + cos(a) * r;
      e.y0 = sky ? rand(4, 9) : -4.5;
      e.arc = sky ? -1 : rand(2.2, 3.6);
      e.ed = sky ? rand(1.3, 1.8) : 0.62 + hypot(e.x1 - e.x0, e.z1 - e.z0) * 0.05;
    }

    /* ---------- striking them ---------- */
    near(x, z, r, f) {
      // the list is only ever replaced or added to while blows are landing, so no copy is needed
      const L = this.foes,
        n = L.length;
      for (let i = 0; i < n; i++) {
        const e = L[i],
          X = e.x - x,
          Z = e.z - z,
          R = r + e.r;
        if (X * X + Z * Z < R * R && !e.dead) f(e);
      }
    }
    num(e, txt, kind) {
      if (e.horde && (this.said = (this.said || 0) + 1) > 5) return;
      super.num(e, txt, kind);
    }
    // where a blow on one of the horde ends up, once hit() has worked out how hard it was
    strew(e, d, crit, mult, o) {
      const source = o.launch || this.p,
        dx = e.x - source.x,
        dz = e.z - source.z,
        l = hypot(dx, dz) || 1,
        ux = dx / l,
        uz = dz / l,
        over = -e.hp / e.max;
      let kn = 0;
      if (!o.dot) {
        const sd = (o.side || 0) * 0.8,
          kx = ux + uz * sd,
          kz = uz - ux * sd,
          kl = hypot(kx, kz) || 1,
          loud = (this.loud = (this.loud || 0) + 1) < 5,
          y = e.kind === 'fledge' ? FLY : 0.8;
        kn = (o.knock ?? 4) * 1.5 * rand(0.75, 1.2);
        e.vx += (kx / kl) * kn;
        e.vz += (kz / kl) * kn;
        if (kn > 1) {
          e.kb = 0.4;
          e.kbSrc = o.src;
        }
        if (o.lift && e.kind !== 'fledge') {
          e.vy = max(e.vy, o.lift * rand(0.9, 1.3));
          e.y = max(e.y, 0.01);
        }
        e.stun = max(e.stun, o.stun || (kn > 6 ? 0.35 : 0.16));
        if (e.st === 'wind') this.cancel(e);
        if (loud) {
          this.fx.impact(e.x - ux * 0.3, y, e.z - uz * 0.3, ux, uz, { crit, power: min(1.2, mult), edge: this.hero.edge });
          sfx(hitSound(crit, o, this.bell), min(1.2, mult), this.pan(e.x));
          this.camKick(ux, uz, o.arrow ? .018 : .06);
          this.shake(o.arrow ? .055 : .12 + min(.2, this.loud * .03));
          this.freeze = max(this.freeze, o.arrow || o.src === 'whirl' ? 0.006 : min(0.07, 0.022 + min(3, mult) * 0.012 + (crit ? 0.014 : 0)));
        } else if (this.loud < 16) this.fx.sparks(e.x, y, e.z, 1, this.hero.edge, 12, ux, uz);
      }
      // powers that answer every blow answer the first few of a frame, however many it struck
      if ((this.procs = (this.procs || 0) + 1) < 7) {
        this.onHit(e, d, crit, o);
      } else if (e.leash > 0 && this.procs < 20) this.onHit(e, d, crit, { ...o, proc: 1 });
      if (e.hp <= 0 && !e.dead) this.reap(e, over, kn, o);
    }
    reap(e, over, kn, o = {}) {
      const p = this.p,
        s = this.s;
      e.dead = true;
      this.cancel(e);
      s.kills++;
      this.fallen = (this.fallen || 0) + 1; // this frame
      this.xp(e.d.xp * e.xpk * 0.26 * D.scaleXp(this.threat));
      p.sip += 0.09 * (1 + (this.st.sipx || 0)); // slay() pours the flask out at 12; here we only save up
      if (p.sip >= 12) {
        p.sip -= 12;
        if (p.flasks < 3) p.flasks++;
      }
      p.um = min(100, p.um + 0.35);
      if (this.tide && e.pack === 'tide') this.tide.left = max(0, this.tide.left - 1);
      this.streak();
      if (this.fallen < 5) {
        this.onSlay(e, o.src);
        if (this.st.killheal) this.heal(this.st.life * this.st.killheal * 0.25, 1);
        if (this.st.myth.crown && p.cds.night > 0) p.cds.night -= 0.25;
        if (this.st.myth.heart) this.pop(e.x, e.z, 2.6, 0.9, 1);
      }
      if (random() < 0.05) this.coins(e.x, e.z, 1);
      else if (random() < 0.004 * this.luck()) this.toss(this.make(), e.x, e.z);
      const dx = e.x - p.x,
        dz = e.z - p.z,
        l = hypot(dx, dz) || 1;
      // struck hard, it goes flying and breaks where it comes down; otherwise it breaks here
      const v = hypot(e.vx, e.vz);
      if (!o.still && (e.fell || ((kn > 5.5 || over > 1.2) && random() < 0.55)) && this.husks.length < 70) {
        const h = this.spareHusks.pop() || {},
          q = max(v, e.fell ? 7 : 5) * rand(0.8, 1.25);
        h.kind = e.kind;
        h.x = e.x;
        h.y = max(e.y + e.lift, e.kind === 'fledge' ? FLY : 0);
        h.z = e.z;
        h.vx = v > 0.5 ? (e.vx / v) * q : (dx / l) * q;
        h.vz = v > 0.5 ? (e.vz / v) * q : (dz / l) * q;
        h.vy = e.fell ? rand(2, 5) : rand(4.5, 8.5) + (o.lift || 0) * 0.5;
        h.face = e.face;
        h.rx = 0;
        h.rz = 0;
        h.wx = rand(7, 15) * (random() < 0.5 ? -1 : 1);
        h.wz = rand(-6, 6);
        h.size = e.size;
        h.go = e.go;
        h.tint = e.tint;
        h.fell = !!e.fell;
        h.t = e.fell ? 4 : rand(0.3, 0.75);
        this.husks.push(h);
      } else
        this.smash(
          e.kind,
          e.x,
          max(e.y + e.lift, e.kind === 'fledge' ? FLY - 1.1 : 0),
          e.z,
          e.face,
          e.size,
          dx / l,
          dz / l,
          0.8 + min(0.6, over * 0.4),
        );
      // what was burning in it jumps to whoever stood too close
      if (!e.fell && !o.pop && (over > 0.5 || random() < 0.3)) this.pop(e.x, e.z, 1.15, 0, 0.5);
      if (this.last(e)) this.quiet(e);
    }
    last(e) {
      if (this.cleared[e.plat] || this.pending(e.plat) || !this.world.lay.P[e.plat]) return false;
      for (const f of this.foes) if (!f.dead && f.plat === e.plat) return false;
      return true;
    }
    quiet(e) {
      this.cleared[e.plat] = 1;
      if (this.world.lay.P[e.plat].kind === 'dock' || this.boss) return;
      if (e.plat !== this.bossAt && !(this.time - this.ebbT < 5)) this.ui.toast('The light here is out');
      this.p.flasks = min(3, this.p.flasks + 1);
    }
    // counting out loud
    streak() {
      const p = this.p;
      p.streak = p.streakT > 0 ? p.streak + 1 : 1;
      p.streakT = max(p.streakT, 1.15);
      const k = MARKS.indexOf(p.streak);
      if (k < 0) return;
      if (k > 1) this.ui.toast(WORDS[k], 1800);
      p.um = min(100, p.um + 12);
      this.freeze = max(this.freeze, 0.06);
      this.punch(0.7);
      this.shake(0.45);
      this.buzz(20);
      this.fx.ring(p.x, p.z, 5 + k * 1.5, k > 1 ? 0xffd070 : 0xb0406f, 0.6);
      this.post.wave(p.x, 0.6, p.z, 0.8 + k * 0.15, this.cam);
      this.shove(p.x, p.z, 4.5 + k, 9);
      sfx('finish');
    }
    // pieces, light, and a sound if the ear has room for one
    smash(kind, x, y, z, face, size, dx, dz, pw) {
      const n = (this.smashed = (this.smashed || 0) + 1),
        fx = this.fx,
        h = y + 0.7,
        whole = this.horde.shatter(kind, x, y, z, face, size, dx, dz, pw, BURSTS[this.quality] ?? 56);
      if (!whole) fx.shards(x, h, z, 2, [0xffffff, 0xffd98a], 6, dx * 4, dz * 4);
      if (n < 4) {
        fx.star(x, h, z, 1.5, 0xffe2a0);
        fx.sparks(x, h, z, 4, [0xffd070, 0xfff0c0], 11, dx * 0.4, dz * 0.4);
        sfx(kind === 'fledge' ? 'shatter_wisp' : 'shatter_choir', 1, this.pan(x));
      }
      if (n < 12)
        for (let i = 0; i < 2; i++)
          fx.mote(x + rand(-0.3, 0.3), h, z + rand(-0.3, 0.3), {
            vy: rand(2.4, 5),
            c: i ? 0xffd98a : 0xffa040,
            s: rand(0.3, 0.55),
            l: rand(0.4, 0.8),
            drag: 1.2,
            k: SPARK,
          });
    }
    // a small burst of light in a moment's time. dmg is in swings of your sword, or, with none, in shares of the victim's life
    pop(x, z, r, dmg, share) {
      if (this.pops.length < 26) this.pops.push({ x, z, r, dmg, share, t: rand(0.05, 0.13) });
    }
    popping(dt) {
      const L = this.pops;
      if (!L.length) return;
      let j = 0,
        done = 0;
      const n = L.length;
      for (let i = 0; i < n; i++) {
        const q = L[i];
        q.t -= dt;
        if (q.t > 0 || done > 5) {
          L[j++] = q;
          continue;
        }
        done++;
        if (done < 3) this.fx.ring(q.x, q.z, q.r * 1.2, 0xffb040, 0.25);
        this.near(q.x, q.z, q.r, (e) => {
          if (q.dmg) return this.hit(e, q.dmg, { proc: 1, dot: 1, credit: 'heart' });
          if (!e.horde || e.born > 0.2) return;
          e.hp -= e.max * q.share;
          this.report?.strike(this.s, e, e.max * q.share, false, 'cascade');
          e.flash = 1;
          const l = hypot(e.x - q.x, e.z - q.z) || 1;
          e.vx += ((e.x - q.x) / l) * 3;
          e.vz += ((e.z - q.z) / l) * 3;
          if (e.hp <= 0) this.reap(e, 0, 0, { pop: random() < 0.45 });
        });
      }
      // pops born of these pops are at the end already
      for (let i = n; i < L.length; i++) L[j++] = L[i];
      L.length = j;
    }
    // pushes the crowd back without hurting it
    shove(x, z, r, v, src) {
      for (const e of this.mob) {
        if (e.dead || e.enter) continue;
        const X = e.x - x,
          Z = e.z - z,
          d = hypot(X, Z) || 1;
        if (d > r) continue;
        const k = v * (1 - (d / r) * 0.6);
        e.vx += (X / d) * k;
        e.vz += (Z / d) * k;
        e.kb = max(e.kb, 0.1);
        e.kbSrc = src;
        e.stun = max(e.stun, 0.2);
        if (e.st === 'wind') this.cancel(e);
      }
    }
    boom(x, z, r, mult, o) {
      super.boom(x, z, r, mult, o);
      if (this.mob.length) this.shove(x, z, r + 2.4, 8, o?.src);
    }

    /* ---------- every frame ---------- */
    updateFoes(dt) {
      this.said = this.procs = this.fallen = this.smashed = 0;
      // the dead leave the list here, once a frame, not one at a time
      const F = this.foes,
        M = this.mob;
      let j = 0;
      M.length = 0;
      for (let i = 0; i < F.length; i++) {
        const e = F[i];
        if (e.horde) {
          if (e.dead) continue;
          M.push(e);
        }
        F[j++] = e;
      }
      F.length = j;
      super.updateFoes(dt);
      if (M.length) this.updateHorde(dt);
      this.popping(dt);
      this.updateHusks(dt);
      this.horde.update(dt);
    }
    // which way to run from each island to reach yours
    plot(here) {
      const L = this.world.lay;
      this.way = L.P.map(() => null);
      if (here < 0) return;
      const Q = [here],
        seen = new Set(Q);
      for (let i = 0; i < Q.length; i++)
        for (const b of L.B) {
          const to = Q[i],
            from = b.a === to ? b.b : b.b === to ? b.a : -1;
          if (from < 0 || seen.has(from)) continue;
          seen.add(from);
          Q.push(from);
          const A = L.P[from],
            C = L.P[to],
            d = hypot(C.x - A.x, C.z - A.z),
            ux = (C.x - A.x) / d,
            uz = (C.z - A.z) / d;
          this.way[from] = {
            ux,
            uz,
            x: A.x,
            z: A.z,
            gx: A.x + ux * (A.r - 2),
            gz: A.z + uz * (A.r - 2),
            ox: C.x - ux * (C.r - 2.5),
            oz: C.z - uz * (C.r - 2.5),
          };
        }
    }
    solidsOf(i) {
      const w = this.world;
      if (!this.rocks || this.rocks.world !== w || this.rocks.n !== w.solids.length) {
        this.rocks = w.lay.P.map((P) => w.solids.filter((s) => hypot(s.x - P.x, s.z - P.z) < (P.bound ?? P.r) + s.r + 1));
        this.rocks.world = w;
        this.rocks.n = w.solids.length;
      }
      return this.rocks[i];
    }
    updateHorde(dt) {
      const M = this.mob,
        n = min(M.length, 512),
        p = this.p,
        T0 = this.time,
        boss = this.boss;
      if (this.here >= 0) this.stood = this.here;
      const here = this.stood ?? 0;
      if ((this.wayT = (this.wayT || 0) - dt) < 0 || this.wayAt !== here || !this.way) {
        this.wayT = 1;
        this.wayAt = here;
        this.plot(here);
      }
      /* who is where */
      const H = this.head,
        N = this.link;
      H.fill(-1);
      let blows = 0;
      for (let i = 0; i < n; i++) {
        const e = M[i];
        e.crowd = e.dens;
        e.dens = 0;
        if (e.st === 'wind') blows++;
        if (e.enter) continue;
        const c = cellOf(e.x, e.z);
        N[i] = H[c];
        H[c] = i;
      }
      // Each cell was filled from the front, so its links run in descending
      // index order. Stop at i to visit each pair once, in the same order.
      for (let i = 0; i < n; i++) {
        const a = M[i];
        if (a.enter) continue;
        const cx = Math.floor(a.x / CELL),
          cz = Math.floor(a.z / CELL),
          air = a.kind === 'fledge';
        for (let X = cx - 1; X <= cx + 1; X++)
          for (let Z = cz - 1; Z <= cz + 1; Z++)
            for (let k = H[((X & (GRID - 1)) << 6) | (Z & (GRID - 1))]; k > i; k = N[k]) {
              const b = M[k];
              if ((b.kind === 'fledge') !== air) continue;
              const x = a.x - b.x,
                z = a.z - b.z,
                q = x * x + z * z;
              if (q > 2.2 || q < 1e-6) continue;
              a.dens++;
              b.dens++;
              const m = (a.r + b.r) * 1.02;
              if (q > m * m) continue;
              const l = sqrt(q),
                s = ((m - l) / l) * 0.32,
                wa = a.st === 'wind' ? 0.15 : 1,
                wb = b.st === 'wind' ? 0.15 : 1;
              a.x += x * s * wa;
              a.z += z * s * wa;
              b.x -= x * s * wb;
              b.z -= z * s * wb;
            }
      }
      // the big ones wade through, and everyone gives them room
      for (const e of this.foes) {
        if (e.horde || e.dead || e.enter || (e.y || 0) > 1) continue;
        const cx = Math.floor(e.x / CELL),
          cz = Math.floor(e.z / CELL),
          R = e.r + 0.35,
          q = Math.ceil(R / CELL);
        for (let X = cx - q; X <= cx + q; X++)
          for (let Z = cz - q; Z <= cz + q; Z++)
            for (let k = H[((X & (GRID - 1)) << 6) | (Z & (GRID - 1))]; k >= 0; k = N[k]) {
              const b = M[k];
              if (b.kind === 'fledge') continue;
              const x = b.x - e.x,
                z = b.z - e.z;
              if (abs(x) > R || abs(z) > R) continue;
              const l = hypot(x, z) || 0.01;
              if (l > R) continue;
              b.x += (x / l) * (R - l) * 0.5;
              b.z += (z / l) * (R - l) * 0.5;
            }
      }
      /* each one */
      const most = min(6, 3 + (this.threat >> 1)),
        third = (this.beat = (this.beat + 1) % 3),
        steer = 1 - exp(-7 * dt),
        slowK = exp(-5 * dt),
        slowA = exp(-2.2 * dt),
        turn = 1 - exp(-9 * dt),
        press = leaping(p) || p.dead ? 0 : 0.82;
      let ripe = null,
        ripeV = 1e9;
      for (let i = 0; i < n; i++) {
        const e = M[i];
        if (e.dead) continue;
        if (boss && e.pack !== 'boss') {
          e.dead = true;
          if (e.pd < 20) this.smash(e.kind, e.x, e.y, e.z, e.face, e.size, 0, 0, 0.8);
          continue;
        }
        const dx = p.x - e.x,
          dz = p.z - e.z,
          d = hypot(dx, dz) || 0.01;
        e.pd = d;
        e.pa = atan2(-dx, -dz);
        if (e.enter) {
          this.wade(e, dt);
          continue;
        }
        if (e.born > 0) e.born -= dt;
        e.flash = max(0, e.flash - dt * 8);
        e.vuln -= dt;
        e.cd -= dt * e.sp;
        if (e.emp > 0) e.emp -= dt;
        if (e.strike > 0) e.strike = max(0, e.strike - dt * 3.2);
        if (e.bleed > 0 && bleedTick(e, dt)) {
          this.hit(e, this.bleedMul(), { dot: 1, credit: 'bleed' });
          if (e.dead) continue;
        }
        const fly = e.kind === 'fledge';
        if (e.far || (d > CHASE_RANGE && e.st === 'chase')) updateCrowdRange(this, e, dt);
        if (e.stun > 0) {
          e.stun -= dt;
          e.wx = e.wz = 0;
        } else if (e.st === 'idle') {
          e.wx = e.wz = 0;
          if (d < (e.sense ?? 9.5) && !p.dead) this.alert(e);
        } else if (e.st === 'wind') {
          e.wx = e.wz = 0;
          this.swing(e, dt);
          if (e.dead) continue;
        } else if (i % 3 === third) {
          if (p.dead) {
            // nothing left to do but stand round and look
            e.wx = sin(T0 * 0.7 + e.ph) * 0.3;
            e.wz = cos(T0 * 0.6 + e.ph) * 0.3;
          } else this.drift(e, d, dx, dz, here, T0);
          const reach = e.kind === 'hound' ? 2.9 : e.kind === 'pilgrim' ? 1.95 : 4;
          let q = d;
          if (e.prey?.on && d > 3) q = hypot(e.prey.x - e.x, e.prey.z - e.z) - 0.6;
          if (e.cd <= 0 && !(e.fear > 0) && q < reach && e.y < 0.2 && q + e.ph * 0.2 < ripeV) {
            ripeV = q + e.ph * 0.2;
            ripe = e;
          }
        }
        if (e.fear > 0) e.fear -= dt;
        /* moving */
        e.sx += (e.wx - e.sx) * steer;
        e.sz += (e.wz - e.sz) * steer;
        if (e.stun > 0) {
          e.sx *= slowK;
          e.sz *= slowK;
        }
        const kv2 = e.vx * e.vx + e.vz * e.vz;
        e.x += (e.sx + e.vx) * dt;
        e.z += (e.sz + e.vz) * dt;
        const kv = kv2 > 36 ? sqrt(kv2) : 0,
          f = e.y > 0.05 ? slowA : slowK;
        e.vx *= f;
        e.vz *= f;
        if (e.kb > 0) e.kb -= dt;
        // you part them as you walk
        if (press && d < press + e.r && !(fly && e.st === 'wind')) {
          const k = (press + e.r - d) / d;
          e.x -= dx * k;
          e.z -= dz * k;
        }
        this.keep(e, kv);
        if (e.dead) continue;
        /* up and down: thrown, or standing on the backs of the rest */
        if (e.y > 0 || e.vy > 0) {
          e.vy -= 24 * dt;
          e.y += e.vy * dt;
          if (e.y <= 0) e.y = e.vy = 0;
        }
        const pile =
          fly || e.y > 0 ? 0 : clamp((e.dens - 6) * 0.13, 0, 0.75) * (0.4 + e.tint) * clamp((9 - d) / 5, 0, 1) * clamp((d - 1.2) * 0.7, 0, 1);
        e.lift += (pile - e.lift) * min(1, dt * 5);
        const sp = hypot(e.sx, e.sz);
        e.run += (min(1, sp / 3) - e.run) * min(1, dt * 8);
        e.go += dt * (fly ? 13 + e.run * 5 : e.kind === 'hound' ? 2.2 + sp * 2.5 : 1.6 + sp * 1.9);
        if (e.st !== 'wind' && !(e.stun > 0)) {
          const a = d < 1.9 || sp < 0.9 ? (e.st === 'idle' ? e.face : e.pa + PI) : atan2(e.sx, e.sz);
          e.face += angDiff(e.face, a) * turn;
        }
      }
      /* taking turns: only a few may be about to strike */
      if (ripe && blows < most && !p.dead && this.mode === 'play' && T0 > (this.nextBlow || 0) && !this.cine?.lock && !this.cine?.tide) {
        this.nextBlow = T0 + max(0.16, 0.34 - this.threat * 0.02) * rand(0.8, 1.2);
        this.windup(ripe);
      }
    }
    // where one of them would like to be going
    drift(e, d, dx, dz, here, t) {
      const v = e.d.spd * e.sp * (e.emp > 0 ? 1.2 : 1),
        fly = e.kind === 'fledge';
      let ux = dx / d,
        uz = dz / d;
      if (e.prey) {
        if (!e.prey.on) e.prey = null;
        else if (d > 3.4) {
          ux = e.prey.x - e.x;
          uz = e.prey.z - e.z;
          d = hypot(ux, uz) || 0.01;
          ux /= d;
          uz /= d;
        }
      }
      if (e.fear > 0) {
        e.wx = -ux * v;
        e.wz = -uz * v;
        return;
      }
      if (e.on !== here && !this.boss && !fly) {
        // another island: along the bridge
        const W = this.way[e.on >= 0 ? e.on : e.last];
        if (W) {
          const aside = (e.x - W.x) * W.uz - (e.z - W.z) * W.ux,
            X = (e.on < 0 || abs(aside) < 1.5 ? W.ox : W.gx) - e.x,
            Z = (e.on < 0 || abs(aside) < 1.5 ? W.oz : W.gz) - e.z,
            l = hypot(X, Z) || 1;
          e.wx = (X / l) * v * 1.25;
          e.wz = (Z / l) * v * 1.25;
          return;
        }
      }
      // tongues of the crowd run ahead while the rest gathers behind them: the lanes turn slowly, and the surge travels inwards
      const lane = sin(e.pa * 3 + t * 0.35) + 0.6 * sin(e.pa * 7 - t * 0.5),
        surge = clamp(0.85 + 0.55 * sin(t * 1.7 + d * 0.6 + lane * 1.6), 0.3, 1.35),
        R = fly ? 2.7 + sin(t * 0.8 + e.ph) * 1 : e.kind === 'hound' ? 1.75 : 1.35,
        near = clamp(1 - (d - R) / 5, 0, 1);
      let go = d > R + 0.25 ? (d > 9 ? 1.35 : surge) : d < R - 0.35 ? -0.7 : 0,
        round = (fly ? 0.95 : 0.5) * near + 0.3 * sin(e.x * 0.4 + t * 0.6) * cos(e.z * 0.37 - t * 0.45);
      // blocked by the ones in front: go round, like water
      if (e.crowd > 5 && d < 7 && d > R + 0.6 && !fly) {
        go *= 0.55;
        round += 0.35;
      }
      const s = e.kind === 'hound' ? e.side : sin(e.pa * 2 + t * 0.25) > 0 ? 1 : -1;
      if (e.cd <= 0.4 && d < 4.5) go = max(go, 0.6);
      e.wx = (ux * go + uz * round * s) * v;
      e.wz = (uz * go - ux * round * s) * v;
    }
    // nobody leaves the ground unless you help them
    keep(e, kv) {
      const w = this.world,
        P = w.lay.P;
      if (w.lock) return w.clampPos(e, e.r);
      let i = e.on;
      if (!P[i] || !onFloor(P[i], e.x, e.z, e.r)) i = floorAt(P, e.x, e.z, e.r);
      e.on = i;
      if (i < 0) {
        const x = e.x,
          z = e.z;
        w.clampPos(e, e.r, false);
        const X = x - e.x,
          Z = z - e.z,
          l = hypot(X, Z);
        if (l < 0.02) return;
        if (kv > 5.5 && e.kind !== 'fledge' && e.vx * X + e.vz * Z > kv * l * 0.35) {
          e.x = x;
          e.z = z;
          e.fell = true;
          if (this.time - (this.fellT || -9) > 1.4) {
            this.fellT = this.time;
            super.num(e, pick(['Mind the step', 'Overboard', 'Man the rails', 'Long way down']), 'crit');
          }
          this.reap(e, 0, 9, { src: e.kb > 0 ? e.kbSrc : null });
        }
        return;
      }
      e.last = i;
      if (e.kind === 'fledge') return;
      for (const s of this.solidsOf(i)) {
        const X = e.x - s.x,
          Z = e.z - s.z,
          m = s.r + e.r * 0.8,
          q = X * X + Z * Z;
        if (q < m * m && q > 1e-6) {
          const l = sqrt(q);
          e.x = s.x + (X / l) * m;
          e.z = s.z + (Z / l) * m;
        }
      }
    }
    wade(e, dt) {
      e.et += dt;
      if (e.et <= 0) return;
      const k = min(1, e.et / e.ed),
        s = e.arc < 0 ? k * k * (3 - 2 * k) : k;
      e.x = lerp(e.x0, e.x1, s);
      e.z = lerp(e.z0, e.z1, s);
      e.y = e.arc < 0 ? e.y0 * (1 - s) : lerp(e.y0, 0, k) + sin(k * PI) * e.arc;
      e.face = atan2(this.p.x - e.x, this.p.z - e.z);
      e.run = 1;
      e.go += dt * 14;
      if (k < 1) return;
      e.enter = null;
      e.on = -2;
      e.born = e.y = 0;
      const a = e.face,
        v = e.d.spd;
      e.sx = sin(a) * v;
      e.sz = cos(a) * v;
      e.cd = rand(0.4, 2);
    }

    /* ---------- their blows ---------- */
    windup(e) {
      const p = this.p,
        q = e.prey?.on && e.pd > 3 ? e.prey : p,
        t = e.d.wind / e.sp;
      e.st = 'wind';
      e.w0 = e.w = t;
      e.aim = q;
      e.face = atan2(q.x - e.x, q.z - e.z);
      if (e.kind === 'hound') e.tele = this.fx.decal('line', e.x, e.z, { ...laneMark(e, HOUND.near, HOUND.far, HOUND.half), dur: t });
      else if (e.kind === 'pilgrim') e.tele = this.fx.decal('cone', e.x, e.z, { ...PILGRIM, yaw: e.face, dur: t, track: follow(e) });
      else {
        e.x1 = q.x + (q === p ? p.mx * 0.25 : 0);
        e.z1 = q.z + (q === p ? p.mz * 0.25 : 0);
        e.tele = this.fx.decal('circle', e.x1, e.z1, { r: DIVE, dur: t });
      }
      syncWindup(e, e.tele);
      sfx('warn_wisp', t, this.pan(e.x));
    }
    swing(e, dt) {
      e.w -= dt;
      if (e.w > 0) return;
      const x = e.x,
        z = e.z,
        a = e.face,
        s = sin(a),
        c = cos(a),
        D0 = e.dmg * (e.prey?.on ? 0.5 : 1);
      if (e.kind === 'hound') {
        this.blow(e, (X, Z) => houndHit(e, X, Z), D0, 'tide', 'pounce');
        e.vx += s * 15;
        e.vz += c * 15;
        e.vy = 3.6;
        e.y = 0.01;
        this.fx.slash(x + s * 1.4, 0.7, z + c * 1.4, a, 1.5, 1, 1, { c: 0xff6a5a, c2: 0xffe0a0, dur: 0.16 });
      } else if (e.kind === 'pilgrim') {
        this.blow(e, (X, Z) => hypot(X - x, Z - z) < PILGRIM.r && abs(angDiff(a, atan2(X - x, Z - z))) < PILGRIM.half, D0, 'tide', 'pilgrim');
        e.vx += s * 5;
        e.vz += c * 5;
        this.fx.burst(x + s * 1.3, 1.1, z + c * 1.3, 6, [DANGER, 0xffd070], 5);
      } else {
        const X1 = e.x1,
          Z1 = e.z1;
        this.blow(e, (X, Z) => hypot(X - X1, Z - Z1) < DIVE, D0, 'tide', 'fledge');
        e.vx += (X1 - x) * 6;
        e.vz += (Z1 - z) * 6;
        this.fx.burst(X1, 0.5, Z1, 6, [DANGER, 0xffffff], 5);
      }
      if (e.dead) return;
      if (e.tele) this.fx.kill(e.tele);
      e.tele = null;
      e.st = 'chase';
      e.strike = 1;
      e.cd = rand(2.6, 5);
      sfx('swing', 1);
    }

    /* ---------- the ones in the air ---------- */
    updateHusks(dt) {
      const L = this.husks;
      let j = 0;
      const n = L.length;
      for (let i = 0; i < n; i++) {
        const h = L[i];
        h.vy -= 22 * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.z += h.vz * dt;
        h.rx += h.wx * dt;
        h.rz += h.wz * dt;
        h.t -= dt;
        if (h.fell ? h.y > -13 : h.t > 0 && h.y > 0) {
          L[j++] = h;
          continue;
        }
        this.spareHusks.push(h);
        if (h.fell) this.fx.burst(h.x, h.y, h.z, 3, [0xffdf9a, 0xffffff], 6, { s: 0.5, l: 0.7 });
        else {
          const v = hypot(h.vx, h.vz) || 1;
          this.smash(h.kind, h.x, max(0, h.y - (h.kind === 'fledge' ? 1.1 : 0)), h.z, h.face, h.size, (h.vx / v) * 0.6, (h.vz / v) * 0.6, 1.1);
        }
      }
      L.length = j;
    }
    drawHorde() {
      const H = this.horde,
        cx = this.look.x,
        cz = this.look.z,
        t = this.time,
        back = Math.max(1, this.span || 1) * 1.1; // a camera that stands further off sees more of the crowd
      // A live marble reflection has a second view of the crowd.
      const trim = this.mode === 'play' && !(this.mirror.on && this.mirror.rt) && (this.mob.length || this.husks.length);
      H.begin(trim ? this.cam : null, this.look);
      for (const e of this.foes) {
        if (!e.horde || e.dead || (e.enter && e.et <= 0)) continue;
        const X = abs(e.x - cx),
          Z = e.z - cz;
        if (X > 26 * back || Z < -40 * back || Z > 16 * back) continue;
        const wind = e.st === 'wind',
          k = wind ? 1 - e.w / e.w0 : 0,
          fly = e.kind === 'fledge',
          st = e.stun > 0 && !(e.y > 0);
        H.add(
          e.kind,
          e.x,
          fly && !e.enter
            ? wind || e.strike > 0
              ? lerp(FLY + k * 0.7, 0.55, e.strike > 0.3 ? 1 : e.strike * 3)
              : FLY + sin(t * 2.1 + e.ph) * 0.22 + 0.3 * sin(t * 1.3 + e.pa * 2) + e.y
            : e.y + e.lift + (fly ? FLY : 0),
          e.z,
          e.face,
          e.size * (e.enter === 'pop' ? min(1, e.et / e.ed + 0.1) : 1),
          e.go,
          e.run,
          wind ? k : e.strike > 0 ? 1 + e.strike : 0,
          wind && k > 0.12 ? -(0.3 + 0.7 * k) * (0.72 + 0.28 * sin(k * k * 34)) : e.flash,
          st ? -0.22 : e.y > 0 ? clamp(-e.vy * 0.06, -0.5, 0.5) : 0,
          st ? sin(t * 30 + e.ph) * 0.1 : 0,
          e.tint,
        );
      }
      for (const h of this.husks) H.add(h.kind, h.x, h.y, h.z, h.face, h.size, h.go, 0.6, 0, 0.12, h.rx, h.rz, h.tint);
      H.end();
    }
    /* ---------- The Tide ---------- */
    tideHere(i) {
      return !!this.tide && this.tide.i === i;
    }
    pending(i) {
      return this.tideHere(i) || super.pending(i);
    }
    // the most that may stand on an island at once
    brim() {
      return min(MOST - 10, ([120, 230, 300][this.quality] ?? 230) * (1 - 0.25 * (this.thin || 0)));
    }
    startTide(i) {
      const s = this.s,
        P = this.world.lay.P[i],
        p = this.p,
        first = s.first,
        n = Math.round((first ? 260 : min(960, 500 + this.threat * 44)) * (this.omen('horde') ? 1.3 : 1));
      // the side they come from first: the far one, where you can see it
      const a = PI + clamp(angDiff(PI, atan2(P.x - p.x, P.z - p.z)), -0.9, 0.9);
      this.tide = {
        left: n,
        total: n,
        i,
        t: 0,
        a,
        n: 0,
        fronts: [],
        store: n,
        next: 0.45,
        foes: 0,
        big: first ? 2 : 2 + min(4, 1 + (this.threat >> 1)),
        done: 0,
        intro: first
          ? 'You were one too many. They have sent all of the small ones.'
          : pick(['They have sent everyone.', 'All of the small ones, at once.', 'It is coming in. Stand your ground.']),
      };
      sfx('tide');
      this.dawnline(P, a);
      const x = p.x,
        z = p.z,
        fx = sin(a),
        fz = cos(a);
      if (!leaping(p)) {
        this.film(
          2.5,
          (k) => {
            const e = k * k * (3 - 2 * k),
              q = this.cam.aspect < 1 ? 1.25 : 1;
            return [x - fx * 9 * q, lerp(6.5, 4.2, e) * q, z - fz * 9 * q, x + fx * lerp(6, 13, e), lerp(1.2, 2.4, e), z + fz * lerp(6, 13, e)];
          },
          0.6,
          0.8,
        );
        this.cine.tide = true;
      }
    }
    // a second sunrise, on the wrong side of the sky
    dawnline(P, a) {
      const g = new T.CylinderGeometry(P.r + 26, P.r + 26, 30, 28, 1, true, a - 0.95, 1.9),
        m = new T.Mesh(g, this.fx.beamMat(0xff5a34, 0));
      m.position.set(P.x, -2, P.z);
      this.fx.add(m, 5.5, (t) => {
        m.material.uniforms.a.value = Math.sin(min(1, t * 1.15) * PI) ** 0.7 * 0.95;
        m.position.y = 1 + t * 8;
      });
    }
    // light along the edge where the next of them will climb over
    rimlight(P, a, spread) {
      for (let k = -3; k <= 3; k++) {
        const q = a + (k / 3) * spread;
        this.after(abs(k) * 0.07, () => this.fx.beam(P.x + sin(q) * (P.r - 0.4), P.z + cos(q) * (P.r - 0.4), 0.55, 0xffc060, 1.5, 5));
      }
    }
    updateEncounter(dt) {
      if (this.tide) {
        this.loud = 0;
        this.updateTide(dt);
      }
      super.updateEncounter(dt);
    }
    updateTide(dt) {
      const V = this.tide,
        P = this.world.lay.P[V.i],
        p = this.p;
      if (this.boss) return void (this.tide = null);
      const by = this.here === V.i || hypot(p.x - P.x, p.z - P.z) < P.r + 9;
      if (p.dead || !by) return;
      if (V.intro && !this.cine) {
        this.ui.banner('The Tide', V.intro);
        V.intro = null;
      }
      V.t += dt;
      let alive = V.left - V.store; // on their feet now
      for (const f of V.fronts) alive -= f.n;
      // the music rises with how many are standing, and with how far it has come
      setMood(1, { tide: clamp(0.3 + alive / 130 + (1 - V.left / V.total) * 0.35, 0, 1) });
      if (V.left <= 0 && !V.store && !this.foes.some((e) => e.pack === 'tide' && !e.dead)) {
        this.tide = null;
        return this.ebb(P);
      }
      /* fronts: a rush of one kind from one side, then the next from somewhere else, then all of them from everywhere */
      if (V.store > 0 && V.t > V.next && V.fronts.length < 3) {
        const j = V.n++,
          first = this.s.first,
          plan = [
            ['hound', 0.75, 34, 0],
            ['pilgrim', 1.1, 30, 0.7],
            ['fledge', 0.9, 30, -1],
            ['hound', 0.9, 34, PI * 0.8],
            ['pilgrim', 1.7, 34, 0],
            ['fledge', PI, 34, 0],
          ][j % 6],
          // a front is an eighth of the tide; whatever is left of it comes from everywhere at the end
          n = min(V.store, Math.ceil(V.total / 8));
        V.store -= n;
        V.fronts.push({
          k: plan[0],
          half: plan[1],
          rate: plan[2] * (first ? 1.2 : 1.5 + min(0.5, this.threat * 0.05)),
          a: V.a + plan[3] + rand(-0.2, 0.2),
          n,
          due: 0,
        });
        V.next = V.t + (V.n < 3 ? 3 : 5.2);
        this.rimlight(P, V.fronts[V.fronts.length - 1].a, plan[1]);
        if (j) sfx('choir');
      }
      if (alive < V.total * 0.05 && V.next - V.t > 1.6 && V.t > 3) V.next = V.t + 1.2; // you are quicker than they are
      let room = this.brim() - this.mob.length;
      for (const f of V.fronts) {
        // rows of them: it comes in pulses
        f.due += dt * f.rate * (0.45 + 1.1 * max(0, sin(V.t * 3.6 + f.a)) ** 0.6);
        while (f.due > 1 && f.n > 0 && room > 0) {
          f.due--;
          f.n--;
          room--;
          const a = f.a + (rand(-1, 1) + rand(-1, 1)) * 0.6 * f.half,
            r = P.r - rand(0.9, 3.4),
            e = this.imp(random() < 0.12 ? pick(['hound', 'pilgrim', 'fledge']) : f.k, P.x + sin(a) * r, P.z + cos(a) * r, V.i, 'tide');
          e.st = 'chase';
          this.come(e, 'rim', P);
          this.foes.push(e);
        }
        if (room <= 0) f.due = min(f.due, 1);
      }
      if (V.fronts.some((f) => !f.n)) V.fronts = V.fronts.filter((f) => f.n > 0);
      // champions wade in once it is well under way
      const gone = 1 - V.left / V.total;
      if (V.foes < V.big && gone > 0.22 + (V.foes / V.big) * 0.55) {
        const guards = this.objective?.key === 'tide' && tideGuards[this.node.id],
          lead = V.foes++ % 2 === 1 || !this.s.first,
          a = V.a + rand(-0.7, 0.7),
          e = this.spawn(
            guards ? guards[(V.foes - 1) % guards.length] : pick(lead ? ['votary', 'hart'] : ['votary']),
            P.x + sin(a) * P.r * 0.6,
            P.z + cos(a) * P.r * 0.6,
            V.i,
            'tide',
            lead && V.foes % 2 === 0,
          );
        e.home = V.i;
        if (e.elite && this.s.first) e.hp = e.max *= 0.5;
        this.entrance(e, 'vault');
        sfx('warn');
      }
      // the last handful lose heart and go out by themselves
      if (!V.store && !V.fronts.length && V.left <= max(4, V.total * 0.04)) {
        V.done += dt;
        if (V.done > 3.5) for (const e of this.mob) if (e.pack === 'tide' && !e.dead && !e.enter && random() < dt * 3) this.reap(e, 0, 0, { pop: 1 });
      }
      // left behind on some ledge? back over the edge, nearer to you
      if ((V.sweep = (V.sweep || 0) - dt) < 0) {
        V.sweep = 1.5;
        for (const e of this.mob)
          if (e.pack === 'tide' && !e.enter && e.pd > 19 && this.here === V.i) {
            const a = atan2(p.x - P.x, p.z - P.z) + rand(-1.2, 1.2);
            e.x = P.x + sin(a) * (P.r - 1.5);
            e.z = P.z + cos(a) * (P.r - 1.5);
            this.come(e, 'rim', P);
          }
      }
    }
    // it is over: a held breath, then the spoils
    ebb(P) {
      this.ebbT = this.time; // the banner says it is over; no need to say it twice
      const p = this.p;
      this.bullet = 0.7;
      this.punch(1.2);
      this.shake(0.7);
      this.buzz(50);
      this.post.wave(p.x, 0.4, p.z, 1.8, this.cam);
      this.fx.ring(p.x, p.z, 11, 0xffd070, 0.9);
      this.fx.ring(p.x, p.z, 7, 0xb0406f, 0.7);
      setMood(1, { tide: 0 });
      sfx('tide_break');
      sfx('big');
      this.after(0.35, () => {
        // At the final court the boarding directions are already on screen.
        if (!this.bossDead) this.ui.banner('The tide is out', pick(['Look what it left behind.', 'Mind your feet. It is all sharp.', 'Quiet. You had forgotten quiet.']));
        sfx('loot', 2);
      });
      const at = this.world.clampPos({ x: lerp(p.x, P.x, 0.35), z: lerp(p.z, P.z, 0.35) - 1.5 }, 2);
      this.fx.beam(at.x, at.z, 1.5, 0xffd24a, 1.6, 20);
      for (let k = 0; k < 4; k++)
        this.after(0.5 + k * 0.14, () => {
          this.toss(this.make(k ? undefined : random() < 0.08 * this.luck() ? 3 : 2), at.x, at.z);
          this.fx.burst(at.x, 0.6, at.z, 10, [0xffd24a, 0xffffff], 7, { vy: 6 });
        });
      for (let k = 0; k < 4; k++) this.after(0.45 + k * 0.17, () => this.coins(at.x, at.z, 3));
      this.xp(26 * D.scaleXp(this.threat));
      p.flasks = min(3, p.flasks + 1);
      p.um = 100;
      const plat = this.world.lay.P.indexOf(P);
      if (this.last({ plat })) this.quiet({ plat });
    }
    // you fell. The ones who did it go back over the edge and wait for you
    eventReset() {
      super.eventReset();
      const V = this.tide;
      for (const e of this.foes)
        if (e.horde && !e.dead && e.pack !== 'boss' && (e.pack === 'tide' || e.plat === -6)) {
          this.cancel(e);
          e.dead = true;
          if (V && e.pack === 'tide') V.store++;
        }
      if (!V) return;
      for (const f of V.fronts) V.store += f.n;
      V.fronts = [];
      V.next = V.t + 2;
    }
  };
