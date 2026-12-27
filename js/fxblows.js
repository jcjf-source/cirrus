// The brushes for what rulers do: fxkit's strokes with a time and a life of their own, and the light debris that goes with them.
// Nothing here knows who is fighting. js/ruler_fx.js says which of these belongs to whom.
import { T, TAU, rand } from './gfx.js';
import { DROP } from './fx.js';
import { ARC, CREST, GUST, LANCE, BEAM, CLAW, BLAST, SPLAT, FROST, ORB, BOLT, GROOVE, MIRROR } from './fxkit.js';

const out3 = (t) => 1 - (1 - t) ** 3;
export const MARBLE = new T.Color(11, 10.2, 9.4), // against the black of a slab
  EARTH = new T.Color(4.6, 2.9, 1.7);
const WINE = [0x5a0a28, 0x8e1646, 0xe39ab2]; // darker and colder than the red that means danger
const LEAN = 0.67; // turns something flat towards the play camera

export const Blows = (Base) =>
  class extends Base {
    // a weapon going round. A: the body of it, B: the edge
    arc(x, y, z, yaw, r, arc, dir, A, B, o = {}) {
      const s = rand(1),
        { dur = 0.42, inner = 0.34, tilt = 0, al = 1 } = o;
      return this.add(null, dur, (t) => this.strokes.add(ARC, x, y, z, yaw, arc, r * inner, r, 0, 0, t, dir, A, al, B, s, tilt));
    }
    // a wall thrown up from r0 to r1. half: leave out this much either side of `gap`
    // o.of: water 0, light 1, stone 2, cloth and shadow 3. this.stuff is what the ruler whose turn it is throws up
    crest(x, z, r0, r1, h, A, B, o = {}) {
      const s = rand(1) * 0.99 + (o.of ?? this.stuff ?? 3),
        { dur = 0.6, lean = 0.25, y = 0.04 } = o;
      return this.add(null, dur, (t) => {
        const r = r0 + (r1 - r0) * out3(t),
          up = h * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.2)) ** 0.7;
        this.strokes.add(CREST, x, y, z, 0, TAU, r, r + up * lean, 0, up, t, 1, A, 1, B, s);
      });
    }
    // the same, held by whoever moves it: call each frame
    wall(x, z, yaw, arc, r, h, t, A, B, al = 1, seed = 0, of = 0) {
      this.strokes.add(CREST, x, 0.04, z, yaw, arc, r, r + h * 0.12, 0, h, t, 1, A, al, B, (seed % 0.99) + of);
    }
    // the same along the rim of a sweep: rubble behind a hammer, fire behind a branch (of: 4)
    rise(o, yaw, r, half, h, A, B, of, dir = 1, dur = 0.5, lean = 0.3) {
      const s = rand(1) * 0.99 + of;
      return this.add(null, dur, (t) => {
        const up = h * (of === 4 ? Math.min(1, 0.55 + t * 3) : Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.25)) ** 0.7);
        this.strokes.add(CREST, o.x, 0.04, o.z, yaw, 2 * half, r, r + up * lean, 0, up, t, dir, A, 1, B, s);
      });
    }
    // still water, drawn for this frame
    mirror(x, z, r, time, A, B, al = 1) {
      this.strokes.add(MIRROR, x, 0.066, z, 0, -2 * r, -r, r, 0, 0, time, 1, A, al, B, 0.37);
    }
    gust(x, z, yaw, r, arc, A, B, o = {}) {
      const { dur = 0.55, layers = 2, inner = 0.6 } = o;
      for (let i = 0; i < layers; i++) {
        const s = rand(1);
        this.add(null, dur * (1 + i * 0.25), (t) => this.strokes.add(GUST, x, 0.3 + i * 0.8, z, yaw, arc * (1 - i * 0.15), inner, r, 0, 0.3, t, 1, A, 0.9 - i * 0.25, B, s));
      }
    }
    // from x, z along yaw
    lance(x, z, yaw, len, w, A, B, o = {}) {
      const s = rand(1),
        { dur = 0.4, y = 0.9, from = 0, al = 1 } = o;
      return this.add(null, dur, (t) => this.strokes.add(LANCE, x, y, z, yaw, -w, from, len, 0, 0, t, 1, A, al, B, s));
    }
    beamLane(x, z, yaw, len, w, time, A, B, al = 1, y = 1.2) {
      this.strokes.add(BEAM, x, y, z, yaw, -w, 0.4, len, 0, 0, time, 1, A, al, B, 0.3);
    }
    claws(x, z, yaw, len, w, A, B, dur = 1.5) {
      const s = rand(1);
      return this.add(null, dur, (t) => this.strokes.add(CLAW, x, 0.06, z, yaw, -w, -len / 2, len / 2, 0, 0, t, 1, A, 1, B, s));
    }
    blast(x, z, r, A, B, dur = 0.55) {
      const s = rand(1),
        yaw = rand(TAU);
      return this.add(null, dur, (t) => this.strokes.add(BLAST, x, 0.07, z, yaw, -2 * r, -r, r, 0, 0, t, 1, A, 1, B, s));
    }
    splat(x, z, r, A, B, dur = 1.4) {
      const s = rand(1),
        yaw = rand(TAU);
      return this.add(null, dur, (t) => this.strokes.add(SPLAT, x, 0.065, z, yaw, -2.5 * r, -1.25 * r, 1.25 * r, 0, 0, t, 1, A, 1, B, s));
    }
    frost(x, z, yaw, w, len, A, B, dur = 1.1) {
      const s = rand(1);
      return this.add(null, dur, (t) => this.strokes.add(FROST, x, 0.065, z, yaw, -w, -len / 2, len / 2, 0, 0, t, 1, A, 1, B, s));
    }
    // rows cut into the floor, or threads laid along it
    groove(x, z, yaw, w, len, A, B, rows = 3, dur = 1.2, y = 0.066) {
      const s = rand(1);
      return this.add(null, dur, (t) => this.strokes.add(GROOVE, x, y, z, yaw, -w, -len / 2, len / 2, 0, 0, t, rows, A, 1, B, s));
    }
    // something liquid run out along a lane
    spill(x, z, yaw, w, len, A, B, dur = 1.3) {
      const s = rand(1);
      return this.add(null, dur, (t) => this.strokes.add(SPLAT, x, 0.065, z, yaw, -1.5 * w, -len * 0.62, len * 0.62, 0, 0, t, 1, A, 1, B, s));
    }
    // a black sun hung in the air, drawn for this frame. lit: which side of it the light is on
    orb(x, y, z, r, time, A, B, lit = 0.8, al = 1) {
      this.strokes.add(ORB, x, y, z, 0, -2 * r, -r, r, 0, 0, time, 1, A, al, B, lit, 0, LEAN);
    }
    // what comes off: feathers, petals, drops, straw. Thrown up and out, and then they take their time
    scatter(k, x, y, z, n, cols, sp = 5, o = {}) {
      const { r = 0.3, up = 0.7, dx = 0, dz = 0, s0 = 0.35, s1 = 0.7, l0 = 0.8, l1 = 1.6, g = 3, drag = 2.4 } = o;
      for (let i = 0; i < n; i++) {
        const a = rand(TAU),
          v = rand(0.25, 1) * sp;
        this.mote(x + Math.sin(a) * rand(r), y, z + Math.cos(a) * rand(r), {
          vx: Math.sin(a) * v + dx * rand(0.5, 1),
          vz: Math.cos(a) * v + dz * rand(0.5, 1),
          vy: rand(0.3, 1) * sp * up,
          k,
          c: cols[i % cols.length],
          s: rand(s0, s1),
          l: rand(l0, l1),
          g,
          drag,
        });
      }
    }
    // the same along a lane or an arc: at(q) gives [x, z, outward x, outward z]
    strew(k, n, at, y, cols, sp = 3, o = {}) {
      for (let i = 0; i < n; i++) {
        const [x, z, dx = 0, dz = 0] = at((i + rand(1)) / n);
        this.scatter(k, x, y, z, 1, [cols[i % cols.length]], sp, { r: 0.4, ...o, dx: dx * (o.push ?? 0), dz: dz * (o.push ?? 0) });
      }
    }
    // a stroke of lightning, stood up on the ground
    bolt(x, z, A, B, h = 5) {
      const s = rand(1),
        side = rand(-0.35, 0.35);
      this.add(null, 0.16, (t) => this.strokes.add(BOLT, x, 0, z, 0, -2.2, 0, 0.01, 0, h, t, 1, A, 1, B, s, 0, side * 0.2));
    }
    // an open wound, twice a second
    drip(x, y, z, r = 0.5) {
      this.scatter(DROP, x, y, z, 5, WINE, 3.4, { r, up: 1.1, g: 11, drag: 0.6, s0: 0.24, s1: 0.5, l0: 0.45, l1: 0.8 });
      if (Math.random() < 0.5) this.splat(x + rand(-1, 1) * (r + 0.3), z + rand(-1, 1) * (r + 0.3), rand(0.5, 0.95), WINE[0], WINE[2], 1.8);
    }
    // paving levered up round the rim of a crater
    // rough: no two pieces of a size
    heave(x, z, r, n, tone = MARBLE, s = 0.26, rough = 0) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(0.35),
          d = r * rand(0.55, 0.82);
        this.spike(x + Math.sin(a) * d, z + Math.cos(a) * d, r * rand(0.8 - rough, 1.2) * s, rand(0.03), { slab: 1, yaw: a + Math.PI, lean: -rand(0.4, 0.75), hold: 0.4 + rand(0.2), tone });
      }
    }
    // rubble thrown out of a lane as something runs through it
    ridge(x, z, yaw, len, w, o = {}) {
      const { n = 7, s = 0.5, step = 0.02, tone = MARBLE } = o,
        sx = Math.sin(yaw),
        sz = Math.cos(yaw);
      for (let i = 0; i < n; i++) {
        const d = ((i + 0.5) / n) * len,
          side = i % 2 ? 1 : -1;
        this.spike(x + sx * d + sz * side * w * 0.42, z + sz * d - sx * side * w * 0.42, s * rand(0.8, 1.2), i * step, { slab: 1, yaw: yaw - side * 1.57, lean: 0.55, hold: 0.36 + rand(0.15), tone });
      }
    }
  };
