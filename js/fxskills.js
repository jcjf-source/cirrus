// What each skill, blow and reward looks like. Black ink first, crimson turning to violet inside it, a little gold last.
// Pure red on the ground belongs to the enemy (DANGER in fx.js): what the hero does there stays on the violet side.
import { T, TAU, rand, clamp, lerp } from './gfx.js';
import {
  tint,
  SLASH,
  RING,
  VORTEX,
  SHAFT,
  BANNER,
  CRESCENT,
  POOL,
  STARS,
  ECLIPSE,
  TEAR,
  SEAL,
  RIFT,
  HALO,
  MOON,
  CUT,
  BRILLIANT,
  DEATH,
  GLOWDOT,
} from './fxkit.js';
export const INK = 0x0b080f,
  VIOLET = 0x6b2468,
  LILAC = 0xb0406f;
const EMBER = 0xff7a3c,
  GOLD = 0xffc861,
  STONE = [0x131116, 0x2b272d, 0x5c5259];
const O = new T.Object3D(),
  A = new T.Vector3(),
  B = new T.Vector3();
const out3 = (t) => 1 - (1 - t) ** 3;
const SPARK = 1,
  FLAME = 2,
  PUFF = 3,
  PETAL = 5,
  DROP = 6,
  DUST = 7;
// one for each kind of greatsword: what flies off it, its body, its edge
const VOICE = [
  [DUST, 0x14100e, 0xe8c79a, [0xe0d0ba, 0x8d765c], { g: 2, s0: 0.4, s1: 0.9, l0: 0.3, l1: 0.6 }],
  [SPARK, 0x06101c, 0x8fd0ff, [0xbfe9ff, 0xffffff], { g: 1, s0: 0.25, s1: 0.5, l0: 0.25, l1: 0.5 }],
  [FLAME, 0x160603, 0xff8a2a, [0xff7a2a, 0xffc45a], { g: -2, s0: 0.5, s1: 1, l0: 0.3, l1: 0.6 }],
  [SPARK, 0x1c1004, 0xffd35a, [0xffc861, 0xfff1d6], { g: 5, s0: 0.3, s1: 0.6, l0: 0.35, l1: 0.7 }],
  [DROP, 0x0b060c, 0xc23a78, [0x1a0612, 0x5a0a28], { g: 9, s0: 0.24, s1: 0.5, l0: 0.35, l1: 0.6 }],
  [PETAL, 0x0c0620, 0xa877ff, [0xbd87ff, 0xf0e0ff], { g: 1, s0: 0.25, s1: 0.5, l0: 0.5, l1: 0.9 }],
];

export const Skills = (Base) =>
  class extends Base {
    /* ---------- blows ---------- */
    // o: crit, big (the target), power, edge
    impact(x, y, z, dx, dz, o = {}) {
      const { crit, big, power = 1, edge = LILAC } = o,
        s = (big ? 1.5 : 0.85) * (0.75 + power * 0.3);
      // the cut lies across the blow, as the camera sees it
      const rot = Math.atan2(-dz * 0.8, dx) + rand(-0.5, 0.5);
      if (crit) {
        this.flash(BRILLIANT, x, y, z, rand(-0.35, 0.35), s * 0.8, s * 0.8, 0.2, 0x3a1500, GOLD);
        this.flash(CUT, x, y, z, rot, Math.min(1.5, s * 1.5), s * 0.2, 0.17, INK, 0xffe2a0);
        this.sparks(x, y, z, 12, [GOLD, 0xffffff, edge], 17, dx, dz, 1.3);
        this.shards(x, y, z, 5, [0xffffff, 0xffd98a, 0x2a1420], 4, dx * 4, dz * 4);
      } else {
        this.flash(CUT, x, y, z, rot, Math.min(1.3, s * 1.2), s * 0.17, 0.14, INK, edge);
        this.sparks(x, y, z, 5, [edge, 0xffffff], 12, dx, dz);
        this.shards(x, y, z, 1, [0xffffff, 0xffd98a], 4, dx * 3, dz * 3);
      }
    }
    // the killing blow: a black moon opens and shuts where they stood, and the light leaves
    slain(x, y, z, dx, dz, elite) {
      const s = elite ? 1.15 : 0.66;
      this.flash(DEATH, x, y, z, rand(-0.4, 0.4), s, s, elite ? 0.36 : 0.28, INK, elite ? GOLD : LILAC);
      this.sparks(x, y, z, elite ? 22 : 8, [GOLD, 0xfff0c0, LILAC], 13, dx * 0.4, dz * 0.4, 1.2);
      this.shards(x, y, z, elite ? 7 : 3, [0xffffff, 0xffe9d8, 0xffd070], 6, dx * 5, dz * 5);
      for (let i = 0; i < (elite ? 9 : 3); i++)
        this.mote(x + rand(-0.4, 0.4), y + rand(-0.3, 0.4), z + rand(-0.4, 0.4), {
          vy: rand(1.8, 3.8),
          c: i % 3 ? 0xffd98a : LILAC,
          s: rand(0.25, 0.5),
          l: rand(0.5, 1),
          drag: 1,
          k: SPARK,
        });
      if (elite) {
        this.seal(x, z, 3.2, 0.9, GOLD);
        this.ring(x, z, 5.5, GOLD, 0.5, 0.12, 0.16);
        this.crack(x, z, 2.4);
      }
    }
    voice(base) {
      return VOICE[base] ?? VOICE[0];
    }
    // the first two swings: the arc in the blade's own colour, and a little of what it is made of let go
    swing(base, x, z, f, r, side) {
      const [k, A, B, cols, o] = this.voice(base);
      this.slash(x, 1.05, z, f, r, 3.1, side, { c: A, c2: B, tilt: side * 0.12 });
      this.strew(k, 8, (q) => {
        const a = f + (q - 0.5) * 2.6;
        return [x + Math.sin(a) * r * 0.85, z + Math.cos(a) * r * 0.85, Math.sin(a), Math.cos(a)];
      }, 0.9, cols, 1.6, { push: 4, ...o });
    }
    // the third blow again, in the voice of the sword it was struck with
    signature(base, x, z, f, r, edge) {
      const sx = Math.sin(f),
        sz = Math.cos(f),
        X = x + sx * 2.1,
        Z = z + sz * 2.1;
      if (base === 0) {
        // the slab: it brings the floor with it
        this.heave(X, Z, r * 1.1, 14, undefined, 0.24, 0.45);
        this.crest(X, Z, r * 0.4, r * 1.1, 1.2, 0x8d765c, 0xe8d3b2, { of: 2, dur: 0.45, lean: 0.6 });
      }
      else if (base === 1) for (const s of [-1, 1]) this.arc(X, 0.8, Z, f + s * 0.7, r * 1.7, 2.7, s, INK, edge, { dur: 0.42, inner: 0.45, tilt: s * 0.3 });
      else if (base === 2) {
        // thorns, and each of them alight
        for (const s of [-0.5, 0, 0.5]) this.lance(x, z, f + s, r + 1.4, 1.1, 0x3a0c30, edge, { dur: 0.4, y: 0.5 });
        this.scatter(FLAME, X, 0.4, Z, 20, [edge, VIOLET, 0xffe2c0], 8, { r: r * 0.7, up: 1.1, g: -1.5, s0: 0.7, s1: 1.6, l0: 0.35, l1: 0.8 });
      }
      else if (base === 3) for (let i = 0; i < 3; i++) this.crest(X, Z, 0.4, r * (1.45 - i * 0.3), 0.5 + i * 0.35, 0x8a5a1e, 0xffe6ae, { of: 1, dur: 0.42 + i * 0.13, lean: 0.8 }); // it rings
      else if (base === 4) {
        // the argument: one line, straight through
        this.lance(x, z, f, r + 4.5, 2, 0x1a0612, edge, { dur: 0.5, y: 0.5 });
        this.groove(x + sx * (r + 3) * 0.6, z + sz * (r + 3) * 0.6, f, 0.9, r + 4, 0x120610, edge, 1, 1.1);
      }
      else if (base === 5) this.claws(X, Z, f + 0.35, r * 2, r * 1.1, INK, edge, 1);
    }
    // a drawn circle of moons
    seal(x, z, r, dur, c = LILAC, dir = 1) {
      const a = rand(TAU),
        s = rand(1);
      return this.add(null, dur, (t) => {
        const R = r * (0.7 + 0.3 * out3(Math.min(1, t * 4)));
        this.marks.add(SEAL, x, 0.07, z, 0, R, R, t, a + dir * t * 0.8, s, INK, Math.min(1, t * 9), c);
      });
    }

    /* ---------- the sword ---------- */
    // the third swing: the blade comes over the top and the ground gives
    slam(x, z, f, r, edge = LILAC) {
      const sx = Math.sin(f),
        sz = Math.cos(f),
        X = x + sx * 2.1,
        Z = z + sz * 2.1,
        s = rand(1);
      this.add(null, 0.3, (t) =>
        this.sweeps.add(SLASH, x + sx * 0.3, 0.35, z + sz * 0.3, f, 1.57, 2.5, 1, 3.5, 0, 0, t * 0.8 + 0.2, -1, INK, 0.95, edge, s),
      );
      this.ring(X, Z, r + 0.5, VIOLET, 0.32, 0.12, 0.2);
      this.crack(X, Z, r, 1.7, 0.5, VIOLET);
      this.strike(X, Z, 0.9);
      for (let i = 0; i < 6; i++) {
        const a = f + (i - 2.5) * 0.42,
          d = r * rand(0.62, 0.85);
        this.spike(X + Math.sin(a) * d, Z + Math.cos(a) * d, rand(0.42, 0.62), 0.01 + Math.abs(i - 2.5) * 0.012, { yaw: a, lean: 0.55, hold: 0.3 });
      }
      this.shards(X, 0.3, Z, 7, STONE, 5);
      this.dust(X, Z, 8, r * 0.7);
    }
    // where any heavy thing lands. weight 0..1 decides how much ground comes with it
    boom(x, z, r, weight = 0.4, c = VIOLET) {
      this.ring(x, z, r * 1.1, c, 0.4, 0.12, 0.22);
      this.crack(x, z, r, 1.6 + weight, weight, VIOLET);
      const n = Math.round(r * (1.6 + weight));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(0.3),
          d = r * rand(0.6, 0.85);
        if (weight > 0.6)
          this.spike(x + Math.sin(a) * d, z + Math.cos(a) * d, r * rand(0.24, 0.34), 0.01, {
            slab: 1,
            yaw: a + Math.PI,
            lean: -rand(0.45, 0.8),
            hold: 0.5,
          });
        else this.spike(x + Math.sin(a) * d, z + Math.cos(a) * d, rand(0.4, 0.65), d * 0.015, { yaw: a, lean: 0.5, hold: 0.28 });
      }
      this.shards(x, 0.3, z, Math.round(5 + weight * 9), STONE, 4 + r);
      this.burst(x, 0.4, z, 9, [INK, LILAC, 0xffffff], r * 2.4);
      this.dust(x, z, 11, r * 0.8);
    }
    dashAway(x, z, a) {
      const s = rand(1);
      this.add(null, 0.24, (t) =>
        this.sweeps.add(
          CRESCENT,
          x + Math.sin(a) * (1 + t * 2),
          0.35,
          z + Math.cos(a) * (1 + t * 2),
          a,
          0,
          1.9,
          0.5,
          1.5,
          0,
          0.25,
          t,
          1,
          INK,
          (1 - t) * 0.85,
          LILAC,
          s,
        ),
      );
      this.burst(x, 0.4, z, 6, [INK, LILAC], 3.5);
    }

    // where the point goes into the stone: an ember, for a moment, with black smoke rolling off it
    strike(x, z, k = 1) {
      this.flash(GLOWDOT, x, 0.45, z, 0, 1.5 * k, 1.1 * k, 0.16, 0xd8264f, EMBER, 0.9);
      this.sparks(x, 0.4, z, 9, [EMBER, 0xffc070, LILAC], 9);
      for (let i = 0; i < 5; i++) {
        const a = rand(TAU);
        this.mote(x + Math.sin(a) * 0.4 * k, 0.35, z + Math.cos(a) * 0.4 * k, {
          vx: Math.sin(a) * 1.6,
          vz: Math.cos(a) * 1.6,
          vy: rand(1.6, 3.2),
          k: PUFF,
          c: INK,
          s: rand(0.7, 1.2) * k,
          l: rand(0.45, 0.75),
          al: 0.8,
          drag: 1.5,
        });
      }
      for (let i = 0; i < 4; i++)
        this.mote(x + rand(-0.4, 0.4), 0.3, z + rand(-0.4, 0.4), { vy: rand(2.5, 5), k: SPARK, c: EMBER, s: rand(0.18, 0.32), l: rand(0.5, 0.9), drag: 0.8 });
    }

    /* ---------- Earthsplitter ---------- */
    fissure(x, z, f, len) {
      const L = len / 2 + 0.3,
        s = rand(1),
        X = x + Math.sin(f) * (L + 0.5),
        Z = z + Math.cos(f) * (L + 0.5),
        grow = len / 30;
      this.add(null, 2.1, (t) => this.marks.add(RIFT, X, 0.055, Z, f, 1.25, L, t, Math.min(1, (t * 2.1) / grow + 0.05), s, INK, 1, VIOLET));
      this.ring(x + Math.sin(f), z + Math.cos(f), 1.9, VIOLET, 0.25);
      this.strike(x + Math.sin(f) * 1.9, z + Math.cos(f) * 1.9, 1);
    }
    // called along the line as the rock comes up. q runs 0 to 1 from the sword to the far end
    fissureStep(x, z, f, q) {
      const px = Math.cos(f),
        pz = -Math.sin(f),
        side = (this.fs = -(this.fs || 1)),
        o = rand(0.1, 0.42) * side,
        s = lerp(0.72, 1.22, q) * rand(0.9, 1.15);
      this.spike(x + px * o, z + pz * o, s, 0, {
        yaw: f + side * rand(0.2, 0.7),
        lean: rand(0.12, 0.4),
        hold: 0.62 - q * 0.2 + rand(0.12),
        crumb: 1,
      });
      this.spike(x - px * side * rand(0.7, 1.05), z - pz * side * rand(0.7, 1.05), 0.42 + q * 0.2, 0.02, {
        slab: Math.random() < 0.5,
        yaw: f - side * 1.5,
        lean: 0.6,
        hold: 0.45 + rand(0.2),
      });
      if (Math.random() < 0.6) this.shards(x, 0.4, z, 2, STONE, 3.5);
      if (Math.random() < 0.55)
        this.mote(x + px * side, 0.3, z + pz * side, {
          vx: px * side * 3,
          vz: pz * side * 3,
          vy: 1,
          k: PUFF,
          c: 0xd8cdc4,
          s: rand(0.7, 1.2),
          l: 0.5,
          al: 0.75,
          drag: 4,
        });
      if (Math.random() < 0.6)
        this.mote(x + rand(-0.3, 0.3), 0.6, z + rand(-0.3, 0.3), {
          vy: rand(2, 4.5),
          k: FLAME,
          c: VIOLET,
          s: rand(0.45, 0.85),
          l: rand(0.25, 0.45),
          drag: 1,
        });
    }

    /* ---------- Whirlwind ---------- */
    // call every frame while spinning; it winds down by itself
    whirl(x, z, r, ang, edge = LILAC) {
      const w = this.wh;
      w.on = 1;
      w.x = x;
      w.z = z;
      w.r = r;
      w.ang = ang;
      w.edge = edge;
    }
    drawWhirl(dt) {
      const w = this.wh;
      w.a = clamp(w.a + (w.on ? dt * 7 : -dt * 5), 0, 1);
      if (!w.on) w.ang += dt * 9;
      if (w.a <= 0) return;
      const { x, z, r, a } = w,
        h = w.ang / TAU + 0.5,
        S = this.sweeps,
        k = 0.8 + 0.2 * out3(a);
      this.marks.add(POOL, x, 0.052, z, -w.ang * 0.5, r * 0.8 * k, r * 0.8 * k, this.now * 3, 0, 0, INK, 0.42 * a, 0x5c1d6e);
      S.add(VORTEX, x, 0, z, 0, 0, TAU, r * 0.62, r * 1.06 * k, 0.12, 0.42, h - 0.12, 1, 0x1d161c, 0.55 * a, EMBER, 0.3);
      S.add(VORTEX, x, 0, z, 0, 0.05, TAU, r * 0.24, r * k, 0.8, 1.05, h, 1, INK, a, w.edge, 0.1);
      if (this.q) S.add(VORTEX, x, 0, z, 0, -0.07, TAU, r * 0.5, r * 0.8 * k, 1.5, 2.15, h - 0.3, 1, INK, 0.8 * a, VIOLET, 0.6);
      if (w.on && Math.random() < dt * 34) {
        const q = rand(TAU),
          c = Math.cos(q),
          s = Math.sin(q),
          d = r * rand(0.75, 1);
        this.mote(x + s * d, 0.2, z + c * d, {
          vx: c * 7 + s,
          vz: -s * 7 + c,
          vy: rand(1, 3),
          k: PUFF,
          c: Math.random() < 0.6 ? INK : 0xb8aea6,
          s: rand(0.8, 1.4),
          l: 0.45,
          al: 0.4,
        });
        if (Math.random() < 0.4) this.mote(x + s * d, 1, z + c * d, { vx: c * 9, vz: -s * 9, vy: rand(0, 2), k: SPARK, c: w.edge, s: 0.35, l: 0.3 });
      }
      w.on = 0;
    }
    // Bladestorm's thrown moon, drawn once per frame by its owner
    moonBlade(x, z, f, t, edge = LILAC) {
      this.sweeps.add(CRESCENT, x, 1, z, f + t * 26, 0.12, 3.1, 0.18, 0.85, 0, 0, t, 1, INK, Math.min(1, (1 - t) * 5), edge, 0);
    }

    /* ---------- Eclipse Leap ---------- */
    // p is the player, who carries the eclipse up with them; it drops on x, z when they do
    eclipse(p, x, z, r, air) {
      this.dashAway(p.x, p.z, Math.atan2(x - p.x, z - p.z));
      this.dust(p.x, p.z, 7, 1.4);
      this.add(null, air + 0.1, (t) => {
        const s = t * (air + 0.1),
          k = clamp(s / (air * 0.62), 0, 1),
          drop = clamp((s - air * 0.72) / (air * 0.28), 0, 1) ** 2,
          R = 2.7 * out3(k) * (1 - drop * 0.75);
        // its shadow gathers where you will land
        this.marks.add(POOL, x, 0.052, z, 0, r * (1.25 - 0.45 * k), r * (1.25 - 0.45 * k), this.now * 2, 0, 0, INK, 0.72 * k, VIOLET);
        this.marks.add(
          ECLIPSE,
          lerp(p.x, x, 0.6),
          lerp(5.3, 0.6, drop),
          lerp(p.z, z, 0.6) - 1.6 * (1 - drop),
          0,
          R,
          R,
          this.now * 4,
          0,
          0,
          0x040306,
          Math.min(1, k * 7) * Math.min(1, (1 - drop) * 5),
          VIOLET,
          0.67,
        );
      });
    }
    leapLand(x, z, r) {
      this.boom(x, z, r, 1);
      this.strike(x, z, 1.5);
      const s = rand(1);
      this.add(null, 0.42, (t) => {
        const R = r * 1.25 * out3(t);
        this.sweeps.add(RING, x, 0.2, z, 0, 0, TAU, R * 0.86, R, 0, 0.9 * (1 - t), t, 1, INK, 0.95, GOLD, s);
      });
      this.flash(GLOWDOT, x, 0.6, z, 0, r * 1.1, r * 0.8, 0.16, LILAC, GOLD, 0.85);
      for (let i = 0; i < 9; i++) {
        const a = rand(TAU);
        this.mote(x + Math.sin(a) * r * 0.5, 0.4, z + Math.cos(a) * r * 0.5, {
          vx: Math.sin(a) * 4,
          vz: Math.cos(a) * 4,
          vy: rand(2, 5),
          k: FLAME,
          c: VIOLET,
          s: rand(0.5, 0.95),
          l: rand(0.3, 0.5),
        });
      }
    }

    /* ---------- Black Chain ---------- */
    // from the live player p to a point, or to foe e once it is caught
    chainTo(p, tx, tz, e, many = 1) {
      const cap = Math.max(6, Math.floor(270 / Math.max(1, many))),
        ph = rand(TAU),
        X0 = p.x,
        Z0 = p.z;
      let snapped = false;
      this.add(null, 0.42, (t) => {
        const fly = Math.min(1, t / 0.3),
          held = e && !e.dead && t > 0.3,
          back = !held && t > 0.3 ? 1 - (t - 0.3) / 0.7 : 1,
          gx = held ? e.x : X0 + (tx - X0) * fly * back,
          gz = held ? e.z : Z0 + (tz - Z0) * fly * back,
          dx = gx - p.x,
          dz = gz - p.z,
          d = Math.hypot(dx, dz) || 0.01,
          n = Math.min(cap, Math.max(2, Math.ceil(d / 0.27))),
          ux = dx / d,
          uz = dz / d,
          // it snakes on the way out, cracks straight when it bites, and shivers
          wave = t < 0.3 ? 0.55 * (1 - fly * 0.6) : 0.3 * Math.exp(-(t - 0.3) * 14) * Math.sin(t * 90),
          at = (q, v) => {
            const w = Math.sin(q * 9 + ph - t * 22) * wave * Math.sin(q * Math.PI);
            return v.set(
              p.x + ux * (0.5 + (d - 0.5) * q) + uz * w,
              1.15 - Math.sin(q * Math.PI) * (held ? 0.05 : 0.3) + w * 0.4,
              p.z + uz * (0.5 + (d - 0.5) * q) - ux * w,
            );
          };
        if (t >= 0.3 && !snapped) {
          snapped = true;
          if (many < 4) this.flash(CUT, gx, 1.1, gz, Math.atan2(-uz * 0.8, ux) + 1.57, e ? 1.5 : 0.8, 0.2, 0.14, INK, LILAC);
          this.sparks(gx, 1.1, gz, e ? 8 : 4, [LILAC, 0xffffff], 9, -ux, -uz);
          if (e) this.ring(gx, gz, 1.5, VIOLET, 0.28);
        }
        at(0, A);
        for (let i = 0; i < n && this.lkm.count < 280; i++) {
          at((i + 1) / n, B);
          O.position.copy(A).lerp(B, 0.5);
          O.scale.set(1, 1, Math.max(0.6, A.distanceTo(B) / 0.27));
          O.lookAt(B);
          if (i % 2) O.rotateZ(1.57);
          O.updateMatrix();
          this.lkm.setMatrixAt(this.lkm.count++, O.matrix);
          A.copy(B);
        }
        if (this.hkm.count < 24) {
          O.position.set(gx, B.y, gz);
          O.scale.setScalar(1.25);
          O.rotation.set(0, Math.atan2(ux, uz), 0);
          O.rotateZ(t < 0.3 ? t * 30 : 0);
          O.updateMatrix();
          this.hkm.setMatrixAt(this.hkm.count++, O.matrix);
        }
      });
    }
    // Full Circle
    chainSweep(x, z, f, r) {
      const s = rand(1);
      this.add(null, 0.4, (t) => this.sweeps.add(SLASH, x, 0.9, z, f + Math.PI, 0, TAU * 0.98, r * 0.8, r, 0, 0, t, 1, INK, 0.9, LILAC, s));
    }

    /* ---------- Crowd's Roar ---------- */
    roar(x, z, r = 8) {
      const s = rand(1);
      this.seal(x, z, r * 0.55, 1.1, GOLD);
      for (let i = 0; i < 3; i++)
        this.add(null, 0.5 + i * 0.11, (t) => {
          const u = clamp((t * (0.5 + i * 0.11) - i * 0.09) / 0.52, 0, 1);
          if (u <= 0 || u >= 1) return;
          const R = 1 + (r * (1 - i * 0.17) - 1) * out3(u),
            H = 0.95 - i * 0.12;
          // banners stand up as they travel, then burn away
          this.sweeps.add(
            BANNER,
            x,
            0.15 + i * 0.35 * (1 - u),
            z,
            u * (i % 2 ? -0.5 : 0.5),
            0,
            TAU,
            R,
            R * 1.05,
            0,
            H * Math.min(1, u * 5) * 1.25,
            u,
            26 - i * 5,
            i % 2 ? 0x4a1430 : INK,
            1,
            i === 1 ? LILAC : GOLD,
            s,
          );
        });
      for (let i = 0; i < 2; i++)
        this.add(null, 0.42 + i * 0.14, (t) => {
          const R = r * 1.08 * out3(t);
          this.sweeps.add(RING, x, 0.1, z, 0, 0, TAU, R * (0.93 - i * 0.05), R, 0, 0, t, 1, VIOLET, 0.8, LILAC, s + i);
        });
      this.beam(x, z, 0.75, VIOLET, 0.4, 6);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        this.mote(x + Math.sin(a) * 0.8, rand(0.2, 1), z + Math.cos(a) * 0.8, {
          vx: Math.sin(a) * 3,
          vz: Math.cos(a) * 3,
          vy: rand(3, 6),
          k: i % 3 ? FLAME : SPARK,
          c: i % 3 ? VIOLET : GOLD,
          s: rand(0.4, 0.75),
          l: rand(0.35, 0.6),
        });
      }
    }

    /* ---------- Nightfall ---------- */
    // the sky opens over x, z and shuts behind the sword. fall is when it lands
    nightfall(x, z, r, fall, big) {
      const s = rand(1),
        W = big ? 4.2 : 1.35,
        Y = big ? 5.4 : 5.8,
        dur = fall + 0.42,
        roll = big ? 0.32 : 1.2 + rand(-0.25, 0.25);
      this.add(null, dur, (t) => {
        const u = t * dur,
          open = u < fall ? out3(clamp(u / (fall * 0.6), 0, 1)) : 1 - clamp((u - fall - 0.06) / 0.34, 0, 1) ** 2;
        this.marks.add(TEAR, x, Y, z - 1.4, 0, W, W * 0.62, this.now, open, s, INK, 1, VIOLET, 0.67, roll);
        if (u < fall) {
          const k = clamp(u / fall, 0, 1),
            R = r * (big ? 1.1 - k * 0.2 : 0.7);
          this.marks.add(POOL, x, 0.052, z, 0, R, R, this.now * 2.5, 0, 0, INK, 0.8 * Math.min(1, k * 3), VIOLET);
          if (big && Math.random() < 0.35)
            this.mote(x + rand(-r, r) * 0.7, 0.2, z + rand(-r, r) * 0.7, { vy: rand(3, 6), k: SPARK, c: LILAC, s: 0.4, l: 0.5, drag: 0.5 });
        }
      });
    }
    nightLand(x, z, r, big) {
      const s = rand(1);
      if (!big) {
        this.crater(x, z, r * 0.7, 1);
        return;
      }
      // for a breath the sword is only a shape against the moon
      this.add(null, 0.16, (t) => {
        const R = 4.6 * (0.8 + 0.2 * out3(t));
        this.marks.add(MOON, x, 3.4, z - 1.6, 0, R, R, t, 0, s, INK, t < 0.45 ? 1 : (1 - t) / 0.55, LILAC, 0.67);
      });
      this.crater(x, z, r * 0.92, 2.7);
      for (let i = 0; i < 2; i++)
        this.add(null, 0.5 + i * 0.2, (t) => {
          const R = r * (1.35 - i * 0.2) * out3(t);
          this.sweeps.add(
            RING,
            x,
            0.15,
            z,
            0,
            0,
            TAU,
            R * (0.8 + i * 0.1),
            R,
            0,
            i ? 0 : 1.1 * (1 - t),
            t,
            1,
            i ? VIOLET : INK,
            0.95,
            i ? LILAC : GOLD,
            s + i * 0.4,
          );
        });
      this.shards(x, 0.5, z, 22, [...STONE, 0xa39aa0], 11);
      this.dust(x, z, 12, r, 0xcfc4c0);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          d = r * rand(0.5, 0.8);
        this.mote(x + Math.sin(a) * d, 0.3, z + Math.cos(a) * d, {
          vx: Math.sin(a) * 2,
          vz: Math.cos(a) * 2,
          vy: rand(3, 7),
          k: FLAME,
          c: VIOLET,
          s: rand(0.6, 1.1),
          l: rand(0.4, 0.7),
        });
      }
    }
    // a hole full of stars, slowly closing
    crater(x, z, r, dur) {
      const s = rand(1),
        yaw = rand(TAU);
      this.add(null, dur, (t) => {
        const R = r * 1.25 * (0.4 + 0.6 * out3(Math.min(1, (t * dur) / 0.16)));
        this.marks.add(STARS, x, 0.056, z, yaw, R, R, t, 0, s, INK, 1, VIOLET);
      });
    }

    /* ---------- rewards ---------- */
    levelUp(p) {
      const s = rand(1);
      this.add(null, 1.5, (t) => {
        const x = p.x,
          z = p.z,
          R = 3.1 * (0.6 + 0.4 * out3(Math.min(1, t * 4)));
        this.marks.add(SEAL, x, 0.07, z, 0, R, R, Math.max(0, t * 1.25 - 0.25), t * 2.2, s, INK, Math.min(1, t * 9), GOLD);
        // two crescents climb around you
        for (let i = 0; i < 2; i++) {
          const u = clamp(t * 1.7 - i * 0.12, 0, 1);
          if (u > 0 && u < 1)
            this.sweeps.add(
              CRESCENT,
              x,
              0.2 + out3(u) * 3.4,
              z,
              u * 9 + i * Math.PI,
              0.1,
              2.5,
              0.9 - u * 0.3,
              1.75 - u * 0.75,
              0,
              0.18,
              u,
              1,
              INK,
              Math.min(1, (1 - u) * 4),
              i ? LILAC : GOLD,
              s,
            );
        }
        const k = Math.sin(Math.PI * Math.min(1, t * 1.5 + 0.08));
        if (k > 0) this.sweeps.add(SHAFT, x, 0, z, 0, 0, TAU, 1.15 * k, 0.8 * k, 0, 9, t, 1, 0xa8742a, 0.6 * k, 0xfff0d0, s);
        if (t < 0.6 && Math.random() < 0.7) {
          const a = rand(TAU);
          this.mote(x + Math.sin(a) * 1.4, 0.2, z + Math.cos(a) * 1.4, {
            vy: rand(3, 6),
            k: SPARK,
            c: Math.random() < 0.6 ? GOLD : LILAC,
            s: rand(0.3, 0.6),
            l: 0.7,
            drag: 0.8,
          });
        }
      });
      this.ring(p.x, p.z, 5.5, GOLD, 0.55, 0.12, 0.14);
      this.flash(BRILLIANT, p.x, 2.6, p.z, 0, 1.5, 1.5, 0.3, 0x3a1500, GOLD);
    }
    // a standing light over a drop. Returns a handle: set visible, x, z; call off() when it is taken
    lootBeam(x, z, rarity, c) {
      const col = tint(c),
        b = {
          x,
          z,
          n: rarity,
          c: col,
          hi: col.clone().lerp(new T.Color(0xffffff), 0.4),
          t: 0,
          s: rand(1),
          visible: false,
          off: () => {
            this.beacons = this.beacons.filter((q) => q !== b);
          },
        };
      this.beacons.push(b);
      return b;
    }
    drawBeacons(dt, lowLoot) {
      for (const b of this.beacons) {
        if (!b.visible) continue;
        b.t += dt;
        const k = out3(Math.min(1, b.t * 3)),
          n = b.n,
          t = this.now + b.s * 9,
          over = 1 + 0.6 * Math.max(0, 1 - b.t * 2.5),
          h = [0, 2.6, 4.6, 7.2][n] * k,
          w = [0, 0.2, 0.27, 0.36][n] * over;
        this.marks.add(HALO, b.x, 0.065, b.z, 0, 0.9 + n * 0.42, 0.9 + n * 0.42, t, n, b.s, b.c, 0.55 + 0.15 * n, b.hi);
        // Keep the halo while a puzzle uses light beams as instructions.
        if (lowLoot) continue;
        this.sweeps.add(SHAFT, b.x, 0, b.z, t * 0.4, 0, TAU, w, w * 0.45, 0, h, t * 0.5, 1, b.c, 0.62 + n * 0.12, b.hi, b.s);
        if (n > 2)
          for (let i = 0; i < 2; i++) {
            const u = (t * 0.32 + i * 0.5) % 1;
            this.sweeps.add(
              CRESCENT,
              b.x,
              0.2 + u * 3.6,
              b.z,
              t * 2.6 + i * Math.PI,
              0.12,
              2.2,
              0.5,
              0.86,
              0,
              0.1,
              u,
              1,
              INK,
              Math.min(1, Math.min(u, 1 - u) * 6),
              b.hi,
              b.s,
            );
          }
        if (n > 1 && Math.random() < dt * (n - 1) * 3)
          this.mote(b.x + rand(-0.5, 0.5), rand(0.1, 0.6), b.z + rand(-0.5, 0.5), {
            vy: rand(0.8, 1.8),
            k: SPARK,
            c: b.hi,
            s: rand(0.2, 0.36),
            l: 0.9,
            drag: 0.5,
          });
      }
    }
  };
