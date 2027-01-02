// The fight with the Kindly Light. Each move is a short script: she takes a pose, the ground says where it will hurt, it hurts,
// and most of them end with her spent and open. A script stops by itself when she changes phase, prays, or dies.
import { T, TAU, clamp, lerp, damp, angDiff, rand, pick, tor, disposeTree, DAY } from './gfx.js';
import { DANGER, FEATHER } from './fx.js';
import { QUILL } from './bolts.js';
import { land, sweep } from './ruler_fx.js';
import { sfx, setMood } from './audio.js';
import { BOSSES } from './bosses.js';
import { syncWarning, warningTime } from './attack_shapes.js';
import * as D from './data.js';

const PI = Math.PI,
  smooth = (k) => k * k * (3 - 2 * k);
const IVORY = [0xfff6e4, 0xffeedd, 0xe9dcc6];

const SEQ = [
  ['sweep', 'clap', 'spears', 'cocoon', 'charge', 'summon', 'rings'],
  ['cocoon', 'beam', 'sweep', 'judge', 'clap', 'charge', 'spears', 'summon'],
];

export const BossFight = (Base) =>
  class extends Base {
    /* ---------- what every boss shares ---------- */
    // who waits on this island: Aurelienne first, then whoever the voyage promised
    bossWho() {
      return this.s.first ? 'aurelienne' : this.s.boss;
    }
    bossStart(B) {
      const who = this.bossWho();
      this.s.faced = [...this.s.faced.filter((k) => k !== who), who]; // latest last
      const f = BOSSES[who];
      return f.start ? f.start(this, B) : this.saintStart(B);
    }
    bossThink(e, dt, d, ang, go) {
      const f = BOSSES[e.who];
      return f.think ? f.think(this, e, dt, d, ang, go) : this.saintThink(e, dt, d, ang, go);
    }
    bossDie(e) {
      const f = BOSSES[e.who];
      return f.die ? f.die(this, e) : this.saintDie(e);
    }
    // puts a boss on the floor, closes the ring of light round it and starts the music. `wait` = seconds before the first move
    bossEnter(B, wait = 4.4, x = B.x, z = B.z - 6) {
      const w = this.world,
        who = this.bossWho(),
        e = this.spawn('boss', x, z, this.bossAt, 'boss');
      e.who = who;
      e.st = 'boss';
      e.face = 0;
      e.phase = 1;
      e.next = wait;
      e.i = 0;
      e.turnId = 0;
      e.prayed = 0;
      e.marks = [];
      e.immune = true;
      e.B = B;
      const life = this.practice?.lab?.target?.bossHp ?? 1;
      Object.assign(e, D.bossLife(e.max * life, this.s.first, this.threat, this.s.tier));
      this.boss = e;
      this.openRing();
      w.lock = { x: B.x, z: B.z, r: B.r };
      setMood(2, { boss: who });
      // The near edge of the gallery holds candles and instruments a metre
      // high. Mark the ring at their feet so the whole first row stays visible.
      const height = w.night ? 0.92 : 3.4;
      const colour = w.night ? (w.night.realm === 'stair' ? 0x9da9ea : 0xffb75a) : DAY.value ? 0xf3dfae : 0xffb58a;
      const m = new T.Mesh(new T.CylinderGeometry(B.r + 0.4, B.r + 0.4, height, 60, 1, true),
        this.fx.beamMat(colour, w.night ? 0.36 : DAY.value ? 0.22 : 0.5));
      m.position.set(B.x, height / 2, B.z);
      this.wall = m;
      w.g.add(m);
      this.p.act = null;
      this.hero.stop();
      this.hero.lift = this.hero.tumble = this.hero.spin = 0; // whatever he was in the middle of
      return e;
    }
    // takes the ring of light down
    openRing() {
      this.world.lock = null;
      if (!this.wall) return;
      this.wall.material.dispose();
      disposeTree(this.wall);
      this.wall = null;
    }
    /* ---------- the Kindly Light ---------- */
    saintStart(B) {
      const e = this.bossEnter(B);
      sfx('choir');
      e.desc = 2.1;
      e.m.pose('cocoon', 0, 1);
      const q = this.cam.aspect < 1 ? 1.2 : 1;
      this.film(
        4.6,
        (k) => {
          const u = smooth(k);
          return [e.x + lerp(-5.5, 3.9, u) * q, lerp(1, 4.6, u), e.z + lerp(9.5, 7.4, u) * q, e.x, lerp(2.9, 3.7, u) + (e.y || 0) * 0.45, e.z];
        },
        0.7,
        0.8,
      );
      this.cine.lock = true;
      this.ui.say('Little shadow. You came all this way to be forgiven.');
      this.after(4.3, () => {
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
    // a long sound that belongs to a move, and stops when the move does
    bossHum(e, name, strength = 1) {
      const stop = sfx(name, strength, this.pan(e.x));
      if (stop) e.hums = [...(e.hums || []).slice(-2), stop];
    }
    bossHush(e) {
      e.cast?.stop?.();
      e.cast = null;
      for (const stop of e.hums || []) stop();
      e.hums = null;
    }
    // forget whatever she was in the middle of, and take its warnings off the ground
    bossDrop(e) {
      this.bossHush(e);
      e.turnId++;
      for (const m of e.marks) this.fx.kill(m);
      e.marks = [];
      e.frameTarget = null;
      e.fix = false;
      e.shield = 0;
    }
    saintThink(e, dt, d, ang, go) {
      const p = this.p,
        B = e.B,
        M = e.m;
      if (e.desc > 0) {
        e.desc -= dt;
        const k = Math.max(0, e.desc / 2.1);
        e.y = 11 * k * k;
        e.vy = 0;
        if (Math.random() < 0.7)
          this.fx.mote(e.x + rand(-2, 2), e.y + rand(0, 5), e.z + rand(-1, 1), { c: 0xffe2a0, vy: 1.5, s: rand(0.15, 0.4), l: 1.2, drag: 1 });
        if (e.desc <= 0) {
          e.y = 0;
          this.shake(0.8);
          this.boomQuiet(e.x, e.z, 5);
          sfx('land');
          M.pose('burst');
          this.after(0.9, () => this.boss === e && M.pose('rest'));
          this.snow(e.x, 3.5, e.z, 26, 5);
        }
        return;
      }
      e.next -= dt;
      M.look = damp(M.look, p.dead ? 0 : clamp(angDiff(e.face, ang), -0.8, 0.8), 5, dt);
      const f = e.hp / e.max;
      M.crack = e.phase === 1 ? (1 - f) * 0.3 : 0.72 + (0.5 - f) * 0.6;
      if (p.dead) return;
      if (!e.fix && d > 5.5) go(ang, e.d.spd * e.sp * (e.phase > 1 ? 1.25 : 1));
      if (e.phase === 1 && f < 0.5) return this.unmask(e);
      if (e.next > 0) return;
      const c = this.bossTurn(e);
      if ((e.prayed < 1 && f < 0.76) || (e.prayed < 2 && f < 0.27)) {
        e.prayed += f < 0.5 ? 2 : 1;
        return this.pray(e, c);
      }
      const seq = SEQ[e.phase - 1];
      this[seq[e.i++ % seq.length] + 'Move'](e, c);
    }
    // The tools a move is written with. Everything in it stops by itself when the boss changes phase or dies.
    bossTurn(e) {
      e.marks = e.marks.filter((m) => !m.dead);
      const p = this.p,
        B = e.B,
        M = e.m,
        id = ++e.turnId,
        q = 1 / e.sp,
        live = () => this.boss === e && !e.dead && e.turnId === id,
        c = {
          q,
          B,
          p,
          dm: e.dmg,
          two: e.phase > 1,
          live,
          at: (t, fn) => this.after(t * q, () => live() && fn()),
          pose: (n, flip) => M.pose(n, flip),
          mark: (kind, x, z, o) => {
            const m = this.fx.decal(kind, x, z, { ...o, dur: o.dur * q });
            syncWarning(this.tasks, m);
            if (o.tell) m.tell = o.tell;
            if (o.attack) m.attack = o.attack;
            e.marks.push(m);
            return m;
          },
          // During the Saint's arena-wide tests, show the middle of the
          // floor on narrow screens. Leave the choice of refuge to the player.
          frameCourt: (t) => {
            const start = this.rt;
            e.frameTarget = (player) => {
              if (this.cam.aspect >= 1 || player.dead || !live()) return;
              // Ease out from the rim with the camera clock. Leave four
              // metres on each side for the halo or the gap.
              const u = clamp((this.rt - start) / 0.45, 0, 1);
              return {
                x: lerp(player.x, B.x, u), z: lerp(player.z, B.z, u),
                span: u * Math.hypot(player.x - B.x, player.z - B.z) + 8,
              };
            };
            c.at(t, () => { e.frameTarget = null; });
          },
          // the end of a move: she sags for `open` seconds, then gathers herself
          end: (t, open = 0) => {
            c.at(t, () => {
              if (open) M.pose('spent');
            });
            c.at(t + open, () => {
              M.pose('rest');
              e.fix = false;
            });
            e.next = (t + open + 0.55) * q;
          },
          home: (t) => {
            // glide back to the middle of the floor
            const x = e.x,
              z = e.z;
            let k = 0;
            this.tasks.push((s) => {
              if (!live()) return false;
              k = Math.min(1, k + s / (t * q));
              e.x = lerp(x, B.x, smooth(k));
              e.z = lerp(z, B.z, smooth(k));
              return k < 1;
            });
          },
        };
      return c;
    }

    // for the camera: she turns a little aside from the player, so a shot of her face has no shoulder in it
    faceLens(e) {
      return (e.face = Math.atan2(this.p.x - e.x, this.p.z - e.z) + 0.85);
    }
    /* ---------- the second face ---------- */
    unmask(e) {
      const M = e.m;
      this.bossDrop(e);
      e.phase = 2;
      e.prayed = Math.max(1, e.prayed);
      e.immune = e.fix = true;
      e.next = 4.1;
      e.i = 0;
      e.vuln = 0;
      this.bolts = [];
      const q = this.cam.aspect < 1 ? 1.45 : 1,
        s = this.faceLens(e);
      this.film(
        3.7,
        (k) => {
          const u = smooth(clamp((k - 0.28) / 0.6, 0, 1)),
            r = lerp(5.2, 9, u) * q,
            a = s + 0.45 - k * 0.35;
          return [e.x + Math.sin(a) * r, lerp(4.4, 2.2, u), e.z + Math.cos(a) * r, e.x, lerp(4.2, 3.3, u), e.z];
        },
        0.3,
        0.7,
      );
      this.cine.lock = true;
      M.pose('clutch');
      sfx('shatter');
      this.shake(0.5);
      this.freeze = 0.12;
      const at = (t, f) => this.after(t, () => this.boss === e && !e.dead && f());
      for (let k = 0; k < 4; k++)
        at(0.25 + k * 0.22, () => {
          this.fx.shards(e.x, 4.6, e.z, 5, [0xffffff, 0xffe9e0], 3);
          this.shake(0.25);
          sfx('hit', 0.6);
        });
      at(1.15, () => {
        setMood(2, { phase: 2 });
        M.broken = 0.001;
        M.pose('burst');
        this.ui.say('You see me now? Good. Then see EVERYTHING.');
        sfx('shatter');
        sfx('big');
        this.freeze = 0.14;
        this.shake(1.1);
        this.post.kick = 1;
        this.post.wash = 0.35;
        this.post.wave(e.x, 3, e.z, 2.4, this.cam);
        this.fx.shards(e.x, 4.6, e.z, 40, [0xffffff, 0xffd98a, 0xffe9e0], 9);
        this.fx.beam(e.x, e.z, 0.7, 0xffa04a, 0.45, 22);
        this.fx.blast(e.x, e.z, 8, 0x8a5a1e, 0xfff0c4, 0.9);
        this.fx.crest(e.x, e.z, 1, 9, 3, 0xd99a3e, 0xfff6da, { of: 1, dur: 0.9, lean: 0.25 });
        this.fx.ring(e.x, e.z, 13, 0xffb060, 0.9);
        this.fx.crack(e.x, e.z, 4.5, 30);
        this.snow(e.x, 4, e.z, 34, 8);
      });
      at(1.9, () => M.pose('reveal'));
      at(3.1, () => {
        e.immune = e.fix = false;
        M.pose('rest');
      });
    }

    /* ---------- things she throws ---------- */
    // feathers that fly in a curve. list: { a: angle, t: when it leaves, v: speed, curl: radians a second }
    plumes(x, z, list, dmg, move) {
      const p = this.p,
        n = list.length,
        dur = Math.max(...list.map((f) => f.t + 19 / f.v)),
        fly = { list: [] },
        L = list.map((_, i) => ({ r: 0.4, look: QUILL, k: (i * 2.4) % 100 }));
      (this.quills ??= []).push(fly);
      return (fly.it = this.fx.add(null, dur, (k) => {
        const T0 = k * dur;
        fly.list.length = 0;
        for (let i = 0; i < n; i++) {
          const f = list[i],
            t = T0 - f.t,
            r = 1.2 + f.v * t;
          if (t > 0 && !f.gone && r <= 20) {
            const a = f.a + f.curl * t,
              X = x + Math.sin(a) * r,
              Z = z + Math.cos(a) * r;
            if (this.swatBolt(X, Z)) {
              f.gone = true;
              continue;
            }
            const h = a + Math.atan2(f.curl * r, f.v),
              q = L[i];
            q.x = X;
            q.z = Z;
            q.vx = Math.sin(h) * 9;
            q.vz = Math.cos(h) * 9;
            q.r = 0.4 * Math.min(1, 0.3 + t * 4);
            fly.list.push(q);
            if (Math.hypot(p.x - X, p.z - Z) < 0.7 && !this.avoidBolt()) {
              this.bossHit(dmg, null, move);
              f.gone = true;
              this.fx.burst(X, 1, Z, 6, [DANGER, 0xffffff], 5);
            }
          }
        }
      }));
    }
    // white ones, only for show, that rock down through the air
    snow(x, y, z, n, dur) {
      this.fx.scatter(FEATHER, x, y, z, n, IVORY, 9, { up: 0.5, g: 1.1, drag: 1.6, s0: 0.55, s1: 1.15, l0: dur * 0.4, l1: dur * 0.75 });
    }
    // a wall of light that runs out across the floor, with one gap in it
    wave(x, z, gap, half, R, v, dmg) {
      const arc = TAU - half * 2,
        edge = 0.5,
        seed = rand(1);
      let done = false;
      return this.fx.add(null, (R - 1) / v, (k) => {
        const r = 1 + (R - 1) * k;
        // light, standing up. The red line at the foot of it is where it hurts
        const al = Math.min(1, (1 - k) * 6);
        this.fx.warnings.add(false, x, z, gap + PI, 0.075, r + edge, 0, PI - half, 1, DANGER, al, 0, r - edge);
        this.fx.wall(x, z, gap + PI, arc, r, 1.9, k * 0.5, 0xc9741e, 0xfff0c4, al, seed);
        this.fx.wall(x, z, gap + PI, arc, r + 0.05, 0.5, k * 0.5, DANGER, 0xffb09a, al, seed + 0.4);
        if (!done && this.hero.lift < 1) {
          const inside = (a, b) => Math.abs(Math.hypot(a - x, b - z) - r) < edge &&
            Math.abs(angDiff(gap, Math.atan2(a - x, b - z))) > half;
          done = this.blow(null, inside, dmg, 'boss', 'clap');
        }
      });
    }

    /* ---------- moves ---------- */
    // wings as blades: one flank cocks back, then comes across
    sweepMove(e, { at, end, pose, mark, p, dm, two }) {
      e.fix = true;
      const n = two ? 3 : 2,
        beat = 1.12;
      for (let k = 0; k < n; k++)
        at(k * beat, () => {
          const f = (e.face = Math.atan2(p.x - e.x, p.z - e.z)),
            t = 0.92,
            r = 9.3,
            half = 1.05,
            s = k % 2;
          pose('cock', s);
          mark('cone', e.x, e.z, { r, half, yaw: f, dur: t, tell: 'Wing sweep' });
          sfx('warn', t / e.sp);
          at(t - 0.09, () => pose('strike', s));
          at(t, () => {
            sweep(this, e, e, f, r, half, s ? -1 : 1);
            sfx('heavy');
            this.shake(0.4);
            this.blow(null, (x, z) => Math.hypot(x - e.x, z - e.z) < r &&
              Math.abs(angDiff(f, Math.atan2(x - e.x, z - e.z))) < half, dm * 1.25, 'boss', 'sweep');
          });
        });
      end(n * beat + 0.15, 1.2);
    }
    // a hand up for each one she calls down
    spearsMove(e, { at, end, pose, mark, p, dm, two, q }) {
      const n = two ? 10 : 6;
      for (let k = 0; k < n; k++)
        at(0.3 + k * 0.24, () => {
          if (k % 2 === 0) pose('bless', (k / 2) % 2);
          const x = p.x + this.in.mx * 1.6 + (k % 3 ? rand(-1.6, 1.6) : 0),
            z = p.z + this.in.my * 1.6 + (k % 3 ? rand(-1.6, 1.6) : 0),
            r = 2.3,
            t = 0.95;
          mark('circle', x, z, { r, dur: t, tell: 'Spears of light' });
          // it can be seen coming: a blade of light, and then the light it came out of
          at(t - 0.16, () => this.fx.add(null, 0.16 * q, (u) => this.fx.flares.add(1, x, 9 * (1 - u) + 1.4, z, 0, 0.7, 3.4, 0.15, 0x8a5a1e, 1, 0xfff3cf)));
          at(t, () => {
            this.fx.beam(x, z, 0.55, 0xffe2a8, 0.4);
            land(this, e, x, z, r);
            this.shake(0.2);
            sfx('boom');
            this.blow(null, (X, Z) => Math.hypot(X - x, Z - z) < r, dm, 'boss', 'spears');
          });
        });
      end(n * 0.24 + 0.95, 0.75);
    }
    // three breaths out, each with a way through
    ringsMove(e, { at, end, pose, mark, dm }) {
      e.fix = true;
      pose('spread');
      for (let k = 0; k < 3; k++) {
        at(k * 0.8, () => mark('circle', e.x, e.z, { r: 2.6, dur: 0.6, a: 0.7, tell: 'Feather rings' }));
        at(0.5 + k * 0.8, () => pose('burst'));
        at(0.6 + k * 0.8, () => {
          const n = 20,
            off = k * 0.16,
            gap = rand(n) | 0;
          for (let j = 0; j < n; j++) if ((j + n - gap) % n > 2) this.shoot(e.x, e.z, off + (j / n) * TAU, 6.2, dm * 0.55, 0.32, { telegraph: 'boss', look: QUILL, move: 'rings' });
          this.fx.crest(e.x, e.z, 0.6, 3, 1.8, 0xd99a3e, 0xfff6da, { of: 1, dur: 0.45, lean: 0.4 });
          this.fx.blast(e.x, e.z, 3.6, 0x8a5a1e, 0xfff0c4, 0.45);
          sfx('bolt');
          at(0.12, () => pose('spread'));
        });
      }
      end(2.5, 1);
    }
    // hands wide, hands together: a wall goes out from between them, and the gap is where she lets you live
    clapMove(e, { at, end, pose, mark, home, frameCourt, p, B, dm, two }) {
      e.fix = true;
      home(0.65);
      pose('spread');
      sfx('choir');
      const n = two ? 3 : 1,
        half = 0.49,
        dir = Math.random() < 0.5 ? 1 : -1;
      const duration = 0.45 + n * 1.25 + 0.25;
      frameCourt(duration);
      let gap = 0;
      for (let k = 0; k < n; k++) {
        const t0 = 0.45 + k * 1.25,
          t = 1.2;
        at(t0, () => {
          gap = (k ? gap : Math.atan2(p.x - B.x, p.z - B.z)) + dir * (k ? 0.95 : 0.75);
          pose('spread');
          mark('cone', B.x, B.z, { r: B.r, half: PI - half, yaw: gap + PI, dur: t, a: 0.8, tell: 'Find the wedge' });
          mark('cone', B.x, B.z, { r: B.r, half, yaw: gap, dur: t + 0.5, c: 0x5a35d0, solid: 1, a: 0.55 });
          sfx('warn', t / e.sp);
        });
        at(t0 + t - 0.12, () => pose('clap'));
        at(t0 + t, () => {
          e.marks.push(this.wave(B.x, B.z, gap, half, B.r, 12.5, dm * 1.1));
          this.fx.sparks(e.x + Math.sin(e.face) * 1.8, 2.6, e.z + Math.cos(e.face) * 1.8, 24, [0xffc45a, 0xffffff], 16);
          this.post.wave(e.x, 2, e.z, 1.4, this.cam);
          this.shake(0.5);
          sfx('boom');
          sfx('heavy');
        });
      }
      end(duration, 1.3);
    }
    // she folds herself up like something asleep, then opens
    cocoonMove(e, { at, end, pose, mark, dm, two }) {
      e.fix = true;
      pose('cocoon');
      sfx('choir');
      const t = 1.35,
        radius = 3.8,
        arms = two ? 5 : 4,
        rows = two ? 10 : 7,
        dir = Math.random() < 0.5 ? 1 : -1,
        a0 = rand(TAU),
        spin = 0.9 * dir;
      mark('circle', e.x, e.z, { r: radius, dur: t, tell: 'Opening wings' });
      for (let j = 0; j < arms; j++)
        mark('line', e.x, e.z, {
          len: 6.5,
          w: 0.9,
          yaw: a0,
          dur: t,
          a: 0.8,
          track: (m, k) => {
            m.rotation.y = a0 + (j / arms) * TAU - spin * t * (1 - k);
          },
        });
      for (let k = 0; k < 5; k++) at(0.2 + k * 0.2, () => this.fx.burst(e.x, 2 + rand(1.5), e.z, 4, [0xffffff, 0xffc45a], 3));
      at(t - 0.08, () => pose('burst'));
      at(t, () => {
        const L = [];
        for (let r = 0; r < rows; r++)
          for (let j = 0; j < arms; j++) L.push({ a: a0 + (j / arms) * TAU + r * 0.2 * dir, t: r * 0.17, v: 6.2, curl: 0.42 * dir });
        e.marks.push(this.plumes(e.x, e.z, L, dm * 0.55, 'plumes'));
        land(this, e, e.x, e.z, radius);
        this.shake(0.55);
        sfx('big');
        this.blow(null, (x, z) => Math.hypot(x - e.x, z - e.z) < radius, dm * 1.2, 'boss', 'cocoon');
        for (let r = 1; r < rows; r += 3) at(r * 0.17, () => sfx('bolt'));
      });
      at(t + 0.35, () => pose('spread'));
      end(t + rows * 0.17 + 0.2, 1.35);
    }
    summonMove(e, { at, end, pose, B, two }) {
      pose('sing');
      this.ui.say(pick(['Sing for them, my dears.', 'My children never leave me.', 'Come, little ones. Come and help.']));
      sfx('choir');
      const L = two ? ['wisp', 'wisp', 'wisp', 'choir', 'votary'] : ['wisp', 'wisp', 'wisp', 'choir'];
      at(0.6, () => {
        if (this.foes.length < 9)
          L.forEach((k, j) => {
            const f = (j / L.length) * TAU + rand(1),
              x = B.x + Math.sin(f) * 9,
              z = B.z + Math.cos(f) * 9;
            this.fx.beam(x, z, 0.8, 0xffe7a8, 0.6);
            this.spawn(k, x, z, this.bossAt, 'boss', false, true);
          });
      });
      end(1.6);
      e.next += 0.9;
    }
    // she rises, wings swept back like a hawk's, and drops
    chargeMove(e, { at, end, pose, mark, live, p, dm, two, q }) {
      e.fix = true;
      const n = two ? 2 : 1,
        t = 1,
        beat = 1.75,
        reach = 2.5,
        travel = 15;
      for (let k = 0; k < n; k++)
        at(k * beat, () => {
          const f = (e.face = Math.atan2(p.x - e.x, p.z - e.z));
          pose('stoop');
          mark('line', e.x - Math.sin(f) * reach, e.z - Math.cos(f) * reach, {
            len: travel + 2 * reach, w: 2 * reach, yaw: f, dur: t, tell: 'Winged rush',
          });
          sfx('warn', t * q);
          at(t - 0.1, () => pose('dive'));
          at(t, () => {
            let l = travel,
              lay = 9,
              done = false;
            const inside = (x, z) => Math.hypot(x - e.x, z - e.z) < reach;
            sfx('heavy');
            this.tasks.push((s) => {
              if (!live()) return false;
              const v = Math.min(l, 30 * s);
              l -= v;
              e.x += Math.sin(f) * v;
              e.z += Math.cos(f) * v;
              if ((lay += v) > 1.6) {
                lay = 0;
                this.fx.lance(e.x - Math.sin(f) * 4, e.z - Math.cos(f) * 4, f, 5, 3.4, 0x9a6a2c, 0xfff0c4, { dur: 0.36, y: 1 });
                this.fx.scatter(FEATHER, e.x, 1.4, e.z, 2, IVORY, 4, { g: 1.4, s0: 0.5, s1: 0.95 });
              }
              if (!done) {
                done = inside(p.x, p.z);
                if (this.blow(null, inside, dm * 1.2, 'boss', 'charge')) {
                  p.vx += Math.cos(f) * 12;
                  p.vz -= Math.sin(f) * 12;
                }
              }
              if (l > 0) return true;
              this.shake(0.4);
              land(this, e, e.x, e.z, 3.4);
              return false;
            });
          });
        });
      end((n - 1) * beat + t + 0.6 / q, 1.3);
    }
    // everything is drawn back and all her eyes look at you
    beamMove(e, { at, end, pose, mark, live, p, dm, B }) {
      e.fix = true;
      pose('reveal');
      let f = (e.face = Math.atan2(p.x - e.x, p.z - e.z));
      const t = 1.15,
        // The beam reaches the far wall even when she starts at the rim.
        len = Math.max(24, B.r + Math.hypot(e.x - B.x, e.z - B.z)),
        width = 2.7,
        hold = 2.8;
      mark('line', e.x, e.z, { len, w: width, yaw: f, dur: t, tell: 'Tracking beam' });
      sfx('warn', t / e.sp);
      at(t, () => {
        let l = hold,
          tk = 0;
        const bm = this.fx.decal('line', e.x, e.z, {
          len,
          w: width,
          yaw: f,
          dur: hold,
          solid: 1,
          track: (m) => {
            m.rotation.y = f;
          },
        });
        const ray = this.fx.add(null, hold, (z) => {
          const w = Math.min(1, z * 14) * Math.min(1, (1 - z) * 9);
          this.fx.beamLane(e.x + Math.sin(f) * 0.8, e.z + Math.cos(f) * 0.8, f, len, 2.9 * w + 0.2, z * hold, 0xc9741e, 0xffe6ae, 1, 1.5);
          // what it does to the floor on the way
          const d = rand(2, len - 2),
            s = rand(-0.7, 0.7);
          this.fx.mote(e.x + Math.sin(f) * d + Math.cos(f) * s, 0.4, e.z + Math.cos(f) * d - Math.sin(f) * s, { c: 0xffc861, vy: rand(1.5, 4), s: rand(0.2, 0.5), l: 0.5 });
        });
        bm.elapsed = ray.elapsed = () => warningTime(hold, l);
        e.marks.push(bm, ray);
        const inside = (x, z) => {
          const X = x - e.x, Z = z - e.z;
          const along = X * Math.sin(f) + Z * Math.cos(f);
          return along > 0 && along < len && Math.abs(X * Math.cos(f) - Z * Math.sin(f)) < width / 2;
        };
        sfx('big');
        this.tasks.push((s) => {
          if (!live()) return false;
          l -= s;
          tk -= s;
          f += clamp(angDiff(f, Math.atan2(p.x - e.x, p.z - e.z)), -0.62 * s * e.sp, 0.62 * s * e.sp);
          e.face = f;
          this.shake(0.15);
          if (tk <= 0 && this.blow(null, inside, dm * 0.6, 'boss', 'beam')) tk = 0.35;
          return l > 0;
        });
      });
      end(t + hold * e.sp + 0.05, 1.3);
    }
    // the whole floor burns; only the dark is safe
    judgeMove(e, { at, end, pose, mark, home, frameCourt, B, dm, q }) {
      e.fix = true;
      home(0.8);
      pose('judge');
      sfx('choir');
      const S = [],
        t = 3.1,
        safe = 3,
        a0 = rand(1);
      for (let k = 0; k < 3; k++) {
        const f = a0 + (k * TAU) / 3,
          r = rand(5, 9);
        S.push({ x: B.x + Math.sin(f) * r, z: B.z + Math.cos(f) * r });
      }
      frameCourt(t);
      mark('circle', B.x, B.z, { r: B.r, dur: t, a: 0.8, tell: 'Reach the dark' });
      for (const s of S) {
        e.marks.push(this.fx.pool(s.x, s.z, safe, t * q + 0.7));
        mark('circle', s.x, s.z, { r: safe, dur: t, c: 0x3a16a0, solid: 1 }); // over the burning floor, so the dark looks dark
      }
      this.ui.toast('Hide in the dark', 2600);
      at(t - 0.12, () => pose('clap'));
      at(t, () => {
        this.shake(1);
        sfx('big');
        this.ui.flash();
        this.fx.crest(B.x, B.z, 1, B.r, 3, 0xc9741e, 0xfff0c4, { of: 1, dur: 0.7, lean: 0.15 });
        this.fx.ring(B.x, B.z, B.r, 0xffe0a0, 0.6);
        for (const s of S) this.fx.crest(s.x, s.z, 3.2, 2.7, 2.2, 0x3a1a78, 0xd3b4ff, { of: 3, dur: 0.6, lean: -0.1 }); // the light breaks round them
        this.blow(null, (x, z) => !S.some((s) => Math.hypot(x - s.x, z - s.z) < safe), dm * 2, 'boss', 'judge');
      });
      end(t + 0.35, 1.2);
    }
    // she prays inside a halo. Break it and she falls open; let her finish and it bursts and mends her
    pray(e, { at, end, pose, mark, home, frameCourt, live, B, dm, q }) {
      const T0 = 6.6,
        R = 2.35,
        N = 10,
        full = (e.shield = e.baseLife * 0.055);
      e.fix = true;
      home(0.7);
      frameCourt(T0);
      pose('pray');
      sfx('choir');
      this.ui.say('Hush. I am praying for you.');
      const instruction = 'Break the halo or the arena burns';
      this.ui.toast(instruction, 2600);
      const G = new T.Group(),
        mat = new T.MeshBasicMaterial({ color: new T.Color(0xffa030).multiplyScalar(1.8) }),
        arc = new T.TorusGeometry(R, 0.13, 6, 6, (TAU / N) * 0.86).rotateX(PI / 2),
        ray = tor(0.16, 0.05, 8).translate(R + 0.26, 0, 0);
      for (let i = 0; i < N; i++) {
        const m = new T.Mesh(arc, mat);
        m.rotation.y = (i / N) * TAU;
        if (i % 2) m.add(new T.Mesh(ray, mat));
        G.add(m);
      }
      let left = N,
        pulse = 0,
        k = 0;
      const halo = this.fx.add(G, T0 * q, (u) => {
        G.position.set(e.x, 1.35 + Math.sin(u * 30) * 0.08, e.z);
        G.rotation.y = u * 7;
        G.scale.setScalar(Math.min(1, u * 12) * (1 + pulse * 0.12));
      });
      halo.tell = 'Break halo';
      e.halo = { full, parts: N };
      e.marks.push(halo);
      at(0.75, () => mark('circle', B.x, B.z, { r: B.r, dur: T0 - 0.75, a: 0.75 }));
      for (let i = 0; i < 2; i++)
        at(2.3 + i * 2, () => {
          const a = rand(TAU);
          e.marks.push(this.plumes(
            e.x,
            e.z,
            Array.from({ length: 9 }, (_, j) => ({ a: a + (j / 9) * TAU, t: 0, v: 5, curl: i ? -0.2 : 0.2 })),
            dm * 0.5, 'quills',
          ));
          sfx('bolt');
        });
      this.tasks.push((s) => {
        if (!live()) return false;
        k += s;
        pulse = damp(pulse, 0, 8, s);
        const on = Math.ceil((e.shield / full) * N);
        while (left > on) {
          G.children[--left].visible = false;
          pulse = 1;
          this.fx.shards(e.x, 1.5, e.z, 5, [0xffd98a, 0xffffff], 6);
          sfx('chain');
        }
        // Resolve the break and the blast together. A strike that broke
        // the last segment this frame still cancels the whole prayer.
        if (e.shield > 0) {
          if (k < T0 * q) return true;
          e.shield = 0;
          e.hp = Math.min(e.max * (e.phase > 1 ? 0.5 : 1), e.hp + e.max * 0.05);
          this.num(e, 'Amen', 'crit');
          this.fx.ring(B.x, B.z, B.r, 0xffd98a, 0.5);
          this.fx.beam(e.x, e.z, 1.4, 0xffd98a, 0.8, 18);
          this.fx.crest(B.x, B.z, 1.5, B.r, 3.2, 0xc9741e, 0xfff0c4, { of: 1, dur: 0.7, lean: 0.15 });
          this.shake(0.9);
          sfx('big');
          this.bossHit(dm * 1.7, null, 'pray');
          return false;
        }
        // broken in time
        this.bossDrop(e);
        e.turnId++;
        e.fix = true;
        e.vuln = 3;
        e.next = 3.6 * q;
        pose('spent');
        this.ui.dismissToast(instruction);
        this.ui.say('No… I had not finished…');
        sfx('shatter');
        sfx('finish');
        this.freeze = 0.12;
        this.shake(0.7);
        this.post.kick = 0.8;
        this.post.wave(e.x, 1.5, e.z, 1.8, this.cam);
        this.fx.shards(e.x, 1.6, e.z, 26, [0xffd98a, 0xffffff], 9);
        this.fx.ring(e.x, e.z, 6, 0x9a6bff, 0.6);
        const id = e.turnId;
        this.after(3 * q, () => {
          if (this.boss !== e || e.turnId !== id) return;
          e.fix = false;
          pose('rest');
        });
        return false;
      });
      at(T0 - 0.1, () => pose('burst'));
      end(T0 + 0.4, 0.8);
    }

    /* ---------- the end of her ---------- */
    saintDie(e) {
      const M = e.m;
      this.bossFell(e);
      this.slow = 0.5;
      this.freeze = 0.22;
      this.post.kick = 1;
      this.post.wash = 0.4;
      this.buzz(120);
      const q = this.cam.aspect < 1 ? 1.5 : 1,
        a = this.faceLens(e) + 0.75,
        y0 = e.y || 0,
        END = 2.35; // on the slowed clock: about four and a half seconds
      this.film(
        6.2,
        (k) => {
          const u = smooth(Math.min(1, k / 0.72)),
            out = smooth(clamp((k - 0.74) / 0.2, 0, 1)),
            r = (lerp(7.4, 5, u) + out * 5) * q,
            b = a - u * 0.6;
          return [e.x + Math.sin(b) * r, lerp(4.2, 2, u) + out * 2.5, e.z + Math.cos(b) * r, e.x, lerp(3.6, 3.1, u) - out, e.z];
        },
        0.25,
        0.9,
      );
      this.cine.lock = true;
      sfx('big');
      sfx('shatter');
      setMood(0);
      this.shake(1.1);
      this.fx.shards(e.x, 3, e.z, 40, [0xffffff, 0xffd98a, 0xf7c5c5], 9);
      this.snow(e.x, 3.2, e.z, 44, 7);
      M.broken ||= 0.001;
      M.crack = 1;
      M.pose('clutch');
      e.kx = e.kz = e.sqv = 0;
      let t = 0;
      this.tasks.push((dt) => {
        if (t >= END) return false;
        t += dt;
        M.look = damp(M.look, 0, 4, dt);
        M.fall = smooth(clamp((t - 0.75) / 0.8, 0, 1));
        M.root.position.y = y0 * Math.max(0, 1 - t * 2);
        M.root.rotation.set(0, e.face, 0);
        M.root.scale.setScalar(1);
        // the light gets out of her in the last moments
        const w = clamp((t - END + 0.5) / 0.5, 0, 1);
        M.mat.userData.u.uFlashC.value.set(0xffe2b0).multiplyScalar(1.8);
        M.mat.userData.u.uFlash.value = w ** 5 * 0.6;
        M.update(this.time + e.ph, dt, 0);
        if (Math.random() < 0.5)
          this.fx.mote(e.x + rand(-1, 1), rand(0.5, 4.5), e.z + rand(-1, 1), {
            c: pick([0xffc45a, 0xffeec0]),
            vy: rand(1, 3),
            s: rand(0.12, 0.32),
            l: 0.9,
            drag: 1,
          });
        return true;
      });
      this.after(0.6, () => {
        M.pose('reach');
        this.ui.say('But… who will keep them warm…');
        sfx('choir');
      });
      for (const [k, v] of [
        [0.35, 0.4],
        [0.95, 0.3],
        [1.5, 0.35],
        [1.85, 0.5],
        [2.1, 0.7],
      ])
        this.after(k, () => {
          this.fx.shards(e.x, 2 + rand(2), e.z, 12, [0xffffff, 0xffd98a, 0xf7c5c5], 6);
          this.shake(v);
          sfx('hit', 0.8);
        });
      this.after(1.5, () => {
        // the halos land
        this.fx.ring(e.x, e.z, 3, 0xffd98a, 0.4);
        sfx('land');
      });
      this.after(END, () => {
        this.slow = 1;
        this.freeze = 0.1;
        this.fx.shatter('boss', M.root, 0, 0, 1.7, 0.9);
        this.fx.sparks(e.x, 2.5, e.z, 60, [0xffc45a, 0xfff0c0, 0xb0406f], 22);
        this.fx.crack(e.x, e.z, 6, 9);
        this.post.wave(e.x, 2, e.z, 2.4, this.cam);
        this.post.wash = 0.5;
        this.post.kick = 1;
        this.shake(1.1);
        this.buzz(120);
        this.fx.beam(e.x, e.z, 1.1, 0xffe2b0, 1.2, 22);
        this.fx.blast(e.x, e.z, 8, 0x4a1c4a, 0xfff0d0, 1.1);
        this.fx.crest(e.x, e.z, 0.8, 8, 3.4, 0x8a5a1e, 0xffe2c4, { of: 1, dur: 1, lean: 0.25 });
        this.fx.seal(e.x, e.z, 5, 2, 0xffd98a);
        this.fx.ring(e.x, e.z, 14, 0x6b2468, 1);
        this.snow(e.x, 3, e.z, 40, 9);
        this.bossSpoils(e);
      });
    }
    // the first instant of any death: every threat stops and its helpers go with it
    bossFell(e) {
      this.bossDead = true;
      this.boss = null;
      e.dead = true;
      this.bossHush(e);
      this.tasks = [];
      if (this.p.dead) {
        // A lingering effect can finish the fight after the defeat panel opened.
        if (this.mode === 'dead') this.ui.retryCost();
        else this.after(0.55, () => this.over());
      }
      for (const it of this.fx.items) this.fx.kill(it);
      for (const f of [...this.foes])
        if (f !== e && f.pack === 'boss') {
          f.hp = 0;
          this.slay(f);
        }
      // Slaying the last guards can itself fire Shrapnel Saints.
      this.bolts = [];
    }
    // opens the ring, pays out, calls the ship. Call it once the death scene is over; it also removes the boss
    bossSpoils(e) {
      if (this.outro === e) this.outro = null;
      const s = this.s;
      e.m.free();
      this.foes = this.foes.filter((f) => f !== e);
      this.openRing();
      sfx('shatter');
      sfx('big');
      sfx('victory');
      if (this.practice?.lab) {
        this.report?.stop('clear',s);
        this.ui.banner('Trial complete','Open Sandbox to change the build or fight again.','drill');
        return;
      }
      s.clears++;
      const reserved = this.onClear();
      s.kills++;
      this.xp(e.d.xp * D.scaleXp(this.threat));
      this.bossDrops(reserved).forEach((it, k) => this.tossLater(it, e.x, e.z, 0.3 + k * 0.16));
      this.coins(e.x, e.z, 14);
      this.p.flasks = 3;
      this.world.callShip();
      this.after(3.4, () => this.ui.banner('The light is out', this.paths ? 'The way out is open. Gather your spoils and follow the gold tip.' : 'Your airship is coming alongside. Gather your spoils and board her.'));
      this.save();
    }
  };
