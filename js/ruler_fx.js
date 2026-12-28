// What each ruler's blows are made of. The fights say where and how wide; this says that Pascal breaks marble, the Doves shed,
// the Guest splashes and the Gleaner cuts straw. Called from court_moves.js and court_stage.js at the instant a blow lands, so
// nothing in here may warn, delay or hurt. Red stays the colour of a warning; what has already landed wears its owner's own.
import { T, TAU, rand } from './gfx.js';
import { FEATHER, PETAL, DROP, STRAW, DUST, FLAME, SPARK } from './fx.js';
import { EARTH, MARBLE } from './fxblows.js';
import { GLOWDOT } from './fxkit.js';

const { sin, cos, PI, hypot, atan2, max, min, round, abs } = Math;
const GOLD = 0xffc861,
  CREAM = 0xfff1d6,
  IVORY = [0xfff6e4, 0xe9dcc6, 0xffffff],
  STRAWS = [0xe9bd55, 0xb98a2c, 0xf6dc94],
  BLOSSOM = [0xff9fb8, 0xffd3df, 0xe8638b],
  WATER = [0xbfeeff, 0x7fcbe8, 0xffffff],
  DARK = [0x2b1246, 0x4b2580, 0x9a6fe0];
const CLOTH = [0x2a0a12, 0x6b1024, 0xc23a3a],
  EMBER = new T.Color(3.2, 1.0, 0.5);
const VIOLET = new T.Color(2.1, 0.9, 3.4),
  CHAR = new T.Color(1.6, 1.3, 1.2);
const along = (a, b) => (q) => [a.x + (b.x - a.x) * q, a.z + (b.z - a.z) * q];
// around the outside of a sweep, and which way is out
const rim = (o, yaw, r, half) => (q) => {
  const f = yaw + (q - 0.5) * 2 * half;
  return [o.x + sin(f) * r, o.z + cos(f) * r, sin(f), cos(f)];
};

// the ground under any heavy thing, before anybody adds to it
function ground(fx, x, z, r, a, b, o = {}) {
  const { heave = 6, tone = MARBLE, dust = 0xd9cdc0, glow = b, cave = 0.3 } = o;
  fx.blast(x, z, r * 1.3, a, b);
  fx.crack(x, z, r * 0.95, 1.7, cave, glow);
  if (heave) fx.heave(x, z, r, heave, tone);
  fx.dust(x, z, round(6 + r * 1.6), r * 0.75, dust);
}

const KIN = {
  // brass on marble. Everything about him is weight
  pascal: {
    stuff: 2, bow: null, a: 0x4a3524, b: 0xffc472, bolt: 0,
    land(fx, x, z, r, e, move) {
      if (move === 'charge' || e.m?.move === 'charge') {
        // the lane he came down stays ploughed
        const f = e.face, L = 8;
        fx.groove(x - sin(f) * L * 0.5, z - cos(f) * L * 0.5, f, r * 0.9, L, 0x1c1410, 0xcbb79c, 3, 1.6);
        fx.ridge(x - sin(f) * L, z - cos(f) * L, f, L, r, { n: 9, s: 0.7, step: 0.008 });
        fx.crack(x - sin(f) * L * 0.5, z - cos(f) * L * 0.5, r, 2, 0.3, 0xc9743a);
      }
      ground(fx, x, z, r, 0x57402c, 0xffce86, { heave: 9, cave: 0.7 });
      fx.crest(x, z, r * 0.35, r * 0.95, 1.5, 0x8d765c, 0xe8d3b2, { dur: 0.42, lean: 0.5 });
      fx.sparks(x, 0.4, z, 20, [GOLD, CREAM], 15);
      fx.shards(x, 0.4, z, 12, [0xe6dac6, 0xa8977f, 0x6b5a48], 7);
    },
    sweep(fx, o, yaw, r, half, dir) {
      // a hammer has no edge: a broad dark smear, and the floor coming up behind it
      fx.arc(o.x, 0.8, o.z, yaw, r, 2 * half, dir, 0x1c120a, 0xffe2b0, { dur: 0.4, inner: 0.25 });
      fx.rise(o, yaw, r * 0.8, half, 1.7, 0x8d765c, 0xe8d3b2, 2, dir, 0.5, 0.5);
      fx.strew(DUST, 18, rim(o, yaw, r * 0.86, half), 0.2, [0xb8a890, 0x8d765c], 1.2, { push: 7, g: 0, up: 0.4, s0: 0.5, s1: 1.1, l0: 0.35, l1: 0.7 });
      for (let i = 0; i < 5; i++) {
        const [x, z, dx, dz] = rim(o, yaw, r * 0.92, half)((i + 0.5) / 5);
        fx.sparks(x, 0.3, z, 3, [GOLD, CREAM], 10, dx, dz, 1.3);
      }
    },
  },
  // white, soft, and all of it quills
  doves: {
    stuff: 1, a: 0xa59a8c, b: 0xfff4dc, bolt: 1,
    land(fx, x, z, r, e, move) {
      if (move === 'scream') {
        for (let i = 0; i < 3; i++) fx.crest(x, z, 0.8 + i * 0.5, r * (1 - i * 0.16), 0.9 - i * 0.2, 0x9c5a5a, 0xffe9d2, { dur: 0.42 + i * 0.13, y: 0.2 + i * 0.7, lean: 0.9 });
        fx.blast(x, z, r * 1.2, 0x6b3a3a, 0xffe2c0);
        fx.ring(x, z, r, 0xffe2c0, 0.36, 0.1, 0.1);
      } else {
        ground(fx, x, z, r, 0x71665a, 0xfff0d0, { heave: 0, cave: move === 'dive' ? 0.7 : 0.25 });
        if (move === 'dive') for (const s of [-0.5, 0.5]) fx.claws(x + cos(e.face) * s * r, z - sin(e.face) * s * r, e.face + s * 0.4, r * 2.4, r * 0.8, 0x3a302a, 0x8a7a68, 1.1);
        if (move === 'dive') fx.strew(FEATHER, 24, rim({ x, z }, 0, r * 1.1, PI), 0.5, IVORY, 3, { push: 9, up: 1.2, g: 1.6, s0: 0.6, s1: 1.2, l0: 0.7, l1: 1.3 });
        else fx.gust(x, z, 0, r * 1.5, TAU, 0xb8ab9b, 0xffffff);
      }
      fx.scatter(FEATHER, x, 1, z, 18, IVORY, 7, { r: r * 0.5, up: 0.8, g: 1.4, s0: 0.5, s1: 1 });
    },
    sweep(fx, o, yaw, r, half) {
      fx.gust(o.x, o.z, yaw, r, 2 * half, 0x5d564f, 0xffffff, { layers: 3, dur: 0.6, inner: 0.3 });
      const at = rim(o, yaw, 2.4, half * 0.9);
      fx.strew(FEATHER, 20, at, 1.1, IVORY, 1.5, { push: 17, g: 0.8, drag: 1.7, s0: 0.5, s1: 1, l0: 0.7, l1: 1.2 });
      fx.strew(DUST, 8, at, 0.3, [0xe4dacb], 1, { push: 15, g: 0, drag: 2, s0: 1.4, s1: 2.4, l0: 0.5, l1: 0.8 });
    },
  },
  // shadow cut to a pattern, stitched with gold
  // violet is her shade, and the shade is safe: nothing of hers that hurts may wear it
  parasol: {
    stuff: 3, a: 0x5e0f22, b: 0xffb48a, bolt: 3,
    land(fx, x, z, r, e, move) {
      if (move === 'tendrils') {
        // hands of shade: up, and shut
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU + 0.3;
          fx.spike(x + sin(a) * r * 0.62, z + cos(a) * r * 0.62, 0.95, i * 0.008, { yaw: a + PI, lean: 0.55, hold: 0.42, hot: EMBER });
        }
        fx.crest(x, z, r, r * 0.55, 1.5, 0x5e0f22, 0xe0624a, { dur: 0.5, lean: -0.5 });
        fx.blast(x, z, r * 1.15, 0x2a0a12, 0xf08a5a);
        fx.ring(x, z, r, 0xffa06a, 0.32, 0.1, 0.1);
      } else ground(fx, x, z, r, 0x5e0f22, 0xffc9a0, { heave: 0 });
      fx.burst(x, 0.5, z, 12, [0x2a0a12, 0xc23a3a, 0xffd9b0], 5);
    },
    lane(fx, a, b, w, yaw, len) {
      fx.lance(a.x, a.z, yaw, len, w, 0x5e0f22, 0xffc9a0, { dur: 0.5, y: 1.1 });
      fx.lance(a.x, a.z, yaw, len, w * 0.42, 0x8a5a20, 0xffe2a0, { dur: 0.3, y: 1.25 });
      fx.groove(a.x + sin(yaw) * len * 0.5, a.z + cos(yaw) * len * 0.5, yaw, w * 0.5, len * 0.98, 0x14060a, 0xe0624a, 1, 1.1); // the marble splits under it
      fx.sparks(b.x, 1, b.z, 18, [GOLD, 0xffd9b0], 13, -sin(yaw), -cos(yaw));
      fx.strew(PETAL, 12, along(a, b), 0.8, CLOTH, 3, { g: 1.5 });
    },
    sweep(fx, o, yaw, r, half, dir) {
      fx.arc(o.x, 1.2, o.z, yaw, r, 2 * half, dir * 3, 0x6b1024, 0xffb48a, { dur: 0.5, inner: 0.3 });
      fx.arc(o.x, 0.6, o.z, yaw, r * 0.78, 2 * half, dir, 0x4a2b12, 0xffd890, { dur: 0.36, al: 0.85, inner: 0.7 });
      fx.strew(SPARK, 14, rim(o, yaw, r * 0.95, half), 1, [GOLD, 0xffd9b0], 1.5, { push: 3, g: 2, s0: 0.25, s1: 0.45, l0: 0.3, l1: 0.6 });
    },
  },
  // quicksilver, and a great deal of it
  guest: {
    stuff: 0, a: 0x2f6f96, b: 0xe2f7ff, bolt: 0,
    land(fx, x, z, r) {
      fx.crest(x, z, r * 0.35, r * 0.98, 2.7, 0x2f6f96, 0xe2f7ff, { dur: 0.7, lean: 0.45 });
      fx.crest(x, z, r * 0.2, r * 0.6, 3.6, 0x4a94bc, 0xffffff, { dur: 0.55, lean: 0.2 });
      ground(fx, x, z, r, 0x1d4a66, 0xbfe8f6, { heave: 0, dust: 0xbfe0ee, glow: 0x1d4a66 });
      fx.splat(x, z, r * 1.05, 0x2a6a8c, 0xe2f7ff, 1.2);
      fx.scatter(DROP, x, 0.6, z, 34, WATER, 8, { r: r * 0.7, up: 1.5, g: 15, drag: 0.7, s0: 0.14, s1: 0.36, l0: 0.6, l1: 1.1 });
    },
    lane(fx, a, b, w, yaw, len) {
      const mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
      fx.lance(a.x, a.z, yaw, len, w, 0x2f6f96, 0xe9faff, { dur: 0.55, y: 0.5 });
      fx.lance(a.x, a.z, yaw, len, w * 0.5, 0x4a94bc, 0xffffff, { dur: 0.34, y: 1.3 });
      fx.spill(mid.x, mid.z, yaw, w * 0.8, len, 0x3f86ab, 0xf2fcff, 1.3);
      fx.ridge(a.x + sin(yaw) * 3, a.z + cos(yaw) * 3, yaw, len - 3, w, { n: 8, s: 0.75 });
      fx.crest(b.x, b.z, 0.4, w * 0.62, 2.2, 0x2f6f96, 0xe2f7ff, { dur: 0.6, lean: 0.4 });
      fx.strew(DROP, 30, along(a, b), 0.5, WATER, 6, { up: 1.5, g: 15, drag: 0.6, s0: 0.14, s1: 0.34, r: w * 0.4 });
    },
    sweep(fx, o, yaw, r, half, dir) {
      fx.arc(o.x, 1.1, o.z, yaw, r, 2 * half, dir, 0x2a688e, 0xe6f9ff, { dur: 0.5 });
      fx.arc(o.x, 0.5, o.z, yaw, r * 0.9, 2 * half, dir, 0x3e86ae, 0xbfeeff, { dur: 0.6, al: 0.75, inner: 0.55 });
      fx.strew(DROP, 30, rim(o, yaw, r * 0.86, half), 1, WATER, 2.5, { push: 7, up: 1.6, g: 14, drag: 0.8, s0: 0.14, s1: 0.36, l0: 0.5, l1: 0.9 });
    },
  },
  // silk under tension, and the petals it cuts loose
  widow: {
    stuff: 3, a: 0x22101f, b: 0xffdf9a, bolt: 4,
    land(fx, x, z, r) {
      ground(fx, x, z, r, 0x2a1428, 0xffd792, { heave: 6, dust: 0xcdb5ae });
      fx.crest(x, z, r * 0.4, r, 1.3, 0x22101f, 0x8c5a86, { dur: 0.6, lean: 0.8 }); // her skirts, coming down round her
      fx.scatter(PETAL, x, 0.6, z, 26, [...BLOSSOM, 0x3a1a34], 7, { r, up: 0.9, g: 2, s0: 0.3, s1: 0.6 });
    },
    lane(fx, a, b, w, yaw, len, e, move) {
      if (move === 'travel') {
        // the whole strand is plucked: it goes both ways from her
        const f = min(len - 0.5, max(0.5, hypot(e.x - a.x, e.z - a.z))),
          sx = sin(yaw), sz = cos(yaw);
        for (const [d, l] of [[0, len - f], [PI, f]]) {
          fx.lance(a.x + sx * f, a.z + sz * f, yaw + d, l * 1.05, w * 2, 0x1c0a18, 0xe9d3e0, { dur: 0.6, y: 0.3 });
          for (const s of [-1, 1]) fx.lance(a.x + sx * f + sz * s * w * 0.3, a.z + sz * f - sx * s * w * 0.3, yaw + d + s * 0.025, l, 0.42, 0x6a3a58, 0xfff0dc, { dur: 0.45, y: 0.7 + s * 0.25 });
        }
        fx.groove(a.x + sx * len * 0.5, a.z + sz * len * 0.5, yaw, w * 0.95, len, 0x12060f, 0xfff0dc, 5, 1.2);
        fx.strew(PETAL, 34, along(a, b), 2.6, BLOSSOM, 2, { r: w * 0.5, up: 0.3, g: 2.2, l0: 1, l1: 1.9 });
      } else {
        // a hand of threads pulled tight, and then the claw
        fx.groove((a.x + b.x) / 2, (a.z + b.z) / 2, yaw, w * 0.95, len, 0x12060f, 0xd9c4cc, 4, 1);
        fx.lance(a.x, a.z, yaw, len * 1.08, w * 2, 0x1c0a18, 0xb08aa4, { dur: 0.65, y: 0.35 });
        for (let i = -2; i <= 2; i++) fx.lance(a.x + cos(yaw) * i * w * 0.24, a.z - sin(yaw) * i * w * 0.24, yaw - atan2(i * w * 0.24, len), len, 0.45 + (i & 1) * 0.15, 0x6a3a58, 0xfff0dc, { dur: 0.36 + abs(i) * 0.05, y: 0.8 + (2 - abs(i)) * 0.2 });
        fx.claws(b.x - sin(yaw) * 1.5, b.z - cos(yaw) * 1.5, yaw, 4.4, w * 1.1, 0x140a10, 0xb07a30, 1.8);
        fx.blast(b.x - sin(yaw) * 1.6, b.z - cos(yaw) * 1.6, w * 0.7, 0x1c0a18, 0xffe9d8, 0.4);
        // later there is a second hand, crossing the first
        if (e.phase > 1) for (const s of [-1, 1]) {
          const f = yaw + s * 1.15, X = b.x - sin(yaw) * 1.6, Z = b.z - cos(yaw) * 1.6;
          fx.lance(X - sin(f) * 5, Z - cos(f) * 5, f, 10, 1.2, 0x1c0a18, 0xfff6ea, { dur: 0.6, y: 0.6 });
        }
        fx.strew(PETAL, 14, along(a, b), 0.5, BLOSSOM, 4, { g: 2 });
      }
    },
    sweep(fx, o, yaw, r, half, dir) {
      fx.arc(o.x, 1, o.z, yaw, r, 2 * half, dir, 0x2a1428, 0xffdf9a);
    },
  },
  // roots, earth, and pink things pushing up through both
  pippin: {
    stuff: 2, a: 0x54301a, b: 0xffc978, bolt: 2,
    land(fx, x, z, r, e, move) {
      // he is as wide as his own crater, so everything starts at the rim of it
      fx.splat(x, z, r * 1.3, 0x140a05, 0x6e4a2c, 1.5); // the print of him, first and longest
      fx.blast(x, z, r * 1.9, 0x140a05, 0x9a6a3a, 0.7);
      fx.crest(x, z, r * 0.9, r * 1.5, 0.35, 0xf0d0a0, 0xfff1d6, { of: 1, dur: 0.16, lean: 2 });
      fx.crack(x, z, r * 1.55, 1.8, 0.9, 0x5a3018);
      fx.heave(x, z, r * 1.65, 6, EARTH, 0.27, 0.2);
      fx.strew(DUST, 30, rim({ x, z }, 0, r * 0.85, PI), 0.25, [0x9a7350, 0x6e4a2c, 0xb89068], 1.2, { push: 11, g: 0, drag: 3.4, up: 0.5, s0: 0.7, s1: 1.5, l0: 0.4, l1: 0.8 });
      fx.shards(x, 0.6, z, 12, [0x5a3a20, 0x3a2414, 0x8a5a30], 9);
      fx.crest(x, z, r * 0.8, r * 1.3, move === 'slam' ? 1.9 : 1.3, 0x6e452a, 0xe8bd86, { dur: 0.45, lean: 0.6 });
      if (move === 'split') {
        fx.sparks(x, 2, z, 24, [GOLD, CREAM], 14);
        fx.shards(x, 1.8, z, 14, [0x8a5a30, 0x5a3a20, 0xffc978], 9); // the husk
      }
      fx.scatter(STRAW, x, 0.5, z, 12, [0x6f8f4a, 0x9fbf66, 0x4d3420], 7, { r: r * 0.6, up: 1.1, g: 7 });
      fx.crest(x, z, r * 0.9, r * 1.55, 1.1, 0xc7587f, 0xffd9e4, { of: 5, dur: 0.6, lean: 0.9 });
      fx.strew(PETAL, 18, rim({ x, z }, 0, r * 0.9, PI), 0.6, BLOSSOM, 3, { push: 6, up: 1.3, g: 2, s0: 0.35, s1: 0.7 });
    },
    sweep(fx, o, yaw, r, half, dir) {
      fx.arc(o.x, 1, o.z, yaw, r, 2 * half, dir, 0x54301a, 0xffc978);
    },
  },
  // straw, honey and hoar: whatever was in the basket
  gleaner: {
    stuff: 2, a: 0x6e4a14, b: 0xffe49a, bolt: 4,
    land(fx, x, z, r, e, move) {
      if (move === 'honey') {
        fx.stuff = 0;
        fx.splat(x, z, r, 0xe0891a, 0xfff0b8, 1.7);
        fx.crest(x, z, r * 0.3, r * 0.8, 1.4, 0xd98a1c, 0xffe9a4, { dur: 0.42, lean: 0.5 });
        fx.ring(x, z, r, 0xffd97a, 0.32, 0.1, 0.1);
        fx.scatter(DROP, x, 0.5, z, 16, [0xf2a52a, 0xffcf62, 0xc9720e], 5, { r: r * 0.5, up: 1.4, g: 13, drag: 0.8, s0: 0.2, s1: 0.48, l0: 0.5, l1: 0.9 });
      } else {
        ground(fx, x, z, r, 0x5a3d14, 0xffdf94, { heave: 6, tone: EARTH });
        fx.scatter(STRAW, x, 0.6, z, 18, STRAWS, 7, { r: r * 0.6, g: 4 });
      }
    },
    lane(fx, a, b, w, yaw, len, e, move) {
      const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2;
      if (move === 'frost') {
        fx.frost(x, z, yaw, w, len, 0x5fb4d8, 0xeafaff, 1.4);
        fx.lance(x, z, yaw, len / 2, w * 0.8, 0x4a9cc4, 0xf2fcff, { dur: 0.4, y: 0.35 });
        fx.lance(x, z, yaw + PI, len / 2, w * 0.8, 0x4a9cc4, 0xf2fcff, { dur: 0.4, y: 0.35 });
        fx.strew(DROP, 16, along(a, b), 0.4, WATER, 4, { up: 1.2, g: 9, r: w * 0.4, s0: 0.12, s1: 0.28 });
        for (let i = 0; i < 9; i++) {
          const q = (i + 0.5) / 9, s = i % 2 ? 1 : -1;
          fx.shards(a.x + (b.x - a.x) * q + cos(yaw) * s * w * 0.3, 0.4, a.z + (b.z - a.z) * q - sin(yaw) * s * w * 0.3, 2, [0xeafaff, 0x9fdcf5], 3);
        }
      } else {
        // a plough, with nobody behind it
        fx.lance(a.x, a.z, yaw, len, w * 0.7, 0x4a3010, 0xe9bd55, { dur: 0.36, y: 0.6 });
        fx.groove(x, z, yaw, w * 0.95, len, 0x6e5030, 0xd2a464, 3, 0.85);
        fx.ridge(a.x, a.z, yaw, len, w, { n: 9, s: 0.72, tone: EARTH, step: 0.016 });
        fx.strew(STRAW, 22, along(a, b), 0.6, STRAWS, 6, { r: w * 0.4, up: 1.1, g: 5 });
        fx.strew(DUST, 9, along(a, b), 0.4, [0xc9ab84], 2, { g: 0, s0: 1.4, s1: 2.4, l0: 0.5, l1: 0.9, r: w * 0.4 });
      }
    },
    sweep(fx, o, yaw, r, half, dir) {
      fx.arc(o.x, 1.1, o.z, yaw, r, 2 * half, dir, 0x1e1206, 0xffdc8a, { dur: 0.46, inner: 0.35 });
      fx.arc(o.x, 0.5, o.z, yaw, r * 0.95, 2 * half, dir, 0x7d5a1c, 0xe9bd55, { dur: 0.55, al: 0.6, inner: 0.72 });
      fx.strew(STRAW, 34, rim(o, yaw, r * 0.8, half), 0.4, STRAWS, 3.5, { push: 5, up: 1.5, g: 6, r: 1.2, s0: 0.4, s1: 0.8, l0: 0.7, l1: 1.3 });
    },
  },
  // porcelain, wine and appetite
  banquet: {
    stuff: 0, a: 0x6a1230, b: 0xffc9bd, bolt: 0,
    land(fx, x, z, r) {
      fx.splat(x, z, r * 0.85, 0x561440, 0xffb9b0, 1.3);
      fx.crest(x, z, r, r * 0.35, 1.7, 0x8c1c3c, 0xffe7c2, { dur: 0.36, lean: -0.6 }); // it shuts inwards, and what was in it goes out
      fx.blast(x, z, r * 1.9, 0x3f0a24, 0xffe7c2, 0.5);
      fx.crest(x, z, r * 0.8, r * 1.7, 2.6, 0x6a1238, 0xffc9d6, { dur: 0.6, lean: 0.5 });
      fx.flash(GLOWDOT, x, 0.8, z, 0, r * 1.5, r * 1.1, 0.14, 0xffb9a0, 0xfff1d6);
      fx.strew(DROP, 16, rim({ x, z }, 0, r * 0.9, PI), 0.8, [0x8c1c3c, 0xd9647e, 0x561440], 3, { push: 7, up: 1.7, g: 14, drag: 0.7, s0: 0.2, s1: 0.45, l0: 0.5, l1: 0.9 });
      fx.ring(x, z, r, 0xffe0b8, 0.3, 0.1, 0.1);
      fx.shards(x, 0.6, z, 12, [0xfff6e0, 0xffd98a, 0xe9dcc6], 7);
      fx.scatter(DROP, x, 0.5, z, 14, [0x8c1c3c, 0xb93050], 6, { up: 1.3, g: 14, drag: 0.8, s0: 0.16, s1: 0.36, l0: 0.5, l1: 0.8 });
    },
    // the row has shut: a seam of splinters down the middle of it
    lane(fx, a, b, w, yaw, len) {
      const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, n0 = max(2, round(len / 2.4));
      for (const q of [0, PI]) fx.lance(x, z, yaw + q, len / 2, w * 0.2, 0x561440, 0xffe7c2, { dur: 0.24, y: 0.7 });
      fx.spill(x, z, yaw, w * 0.55, len * 0.96, 0x561440, 0xffc9bd, 1.2);
      fx.strew(DROP, n0 * 3, along(a, b), 0.6, [0x8c1c3c, 0xb93050, 0xffd9b0], 5, { up: 1.5, g: 14, drag: 0.8, s0: 0.2, s1: 0.46, l0: 0.5, l1: 0.9 });
      const n = n0;
      for (let i = 0; i < n; i++) {
        const q = (i + 0.5) / n;
        fx.shards(a.x + (b.x - a.x) * q, 0.5, a.z + (b.z - a.z) * q, 3, [0xfff6e0, 0xffd98a, 0xb93050], 6);
      }
      fx.strew(DUST, n, along(a, b), 0.4, [0xe4d2c4], 2.5, { g: 0, s0: 1.4, s1: 2.4, l0: 0.5, l1: 0.9 });
    },
    sweep(fx, o, yaw, r, half) {
      // two rows of teeth meeting in the middle
      for (const s of [-1, 1]) fx.arc(o.x, 1.2 - s * 0.35, o.z, yaw + s * half * 0.5, r, half * 1.1, -s, 0x3f0a24, 0xffe9c8, { dur: 0.4, inner: 0.45, tilt: s * 0.1 });
      const x = o.x + sin(yaw) * r * 0.75, z = o.z + cos(yaw) * r * 0.75;
      for (const s of [-1, 1]) fx.rise(o, yaw, r * (0.72 + s * 0.12), half * 0.8, 1.5, 0xcbbba6, 0xfff6e0, 2, s, 0.42, -s * 0.5); // teeth, leaning in
      fx.spill(o.x + sin(yaw) * r * 0.7, o.z + cos(yaw) * r * 0.7, yaw, 2, r * 0.8, 0x561440, 0xffc9bd, 1.2);
      fx.blast(x, z, 2.6, 0x6a1230, 0xffe7c2, 0.4);
      fx.shards(x, 0.8, z, 12, [0xfff6e0, 0xffd98a], 7);
    },
  },
  aurelienne: {
    stuff: 1, a: 0x8a5a1e, b: 0xfff0c4, bolt: 1,
    land(fx, x, z, r) {
      ground(fx, x, z, r, 0x7a5220, 0xfff0c4, { heave: 5 });
      fx.crest(x, z, r * 0.3, r * 0.9, 1.6, 0xd99a3e, 0xfff6da, { dur: 0.4, lean: 0.5 });
      fx.scatter(FEATHER, x, 0.8, z, 7, IVORY, 6, { g: 1.6, s0: 0.45, s1: 0.8 });
    },
    sweep(fx, o, yaw, r, half, dir) {
      // a wing is not one edge: it is a row of them
      for (let i = 0; i < 2; i++) fx.arc(o.x, 1.3 - i * 0.6, o.z, yaw + i * 0.05, r * (1 - i * 0.2), 2 * half, dir * 2, i ? 0x7a4c18 : 0x4a2a0e, i ? 0xffd68a : 0xfff2cc, { dur: 0.46 + i * 0.07, inner: 0.4 });
      fx.strew(FEATHER, 20, rim(o, yaw, r * 0.72, half), 1.2, IVORY, 2, { push: 8, g: 1.2, s0: 0.5, s1: 0.95 });
    },
  },
  // blossom first, and embers once that has gone
  stag: {
    stuff: 2, bow: 5, a: 0xb5476f, b: 0xfff0e4, bolt: 2,
    land(fx, x, z, r, e) {
      const hot = e.phase > 1; // one big shape, a crack under it, and very little else
      ground(fx, x, z, r, hot ? 0x6b2410 : 0x7a4a4e, hot ? 0xffb45a : 0xffe0d4, { heave: hot ? 4 : 0, tone: CHAR, cave: 0.6, dust: 0xd8c2ae, glow: hot ? 0xff9a3a : 0xffc9d8 });
      if (hot) fx.crest(x, z, r * 0.55, r * 0.98, 3, 0x1a0602, 0xff7a1a, { of: 4, dur: 0.65, lean: 0.35 });
      else fx.crest(x, z, r * 0.4, r, 1.9, 0xc7587f, 0xffeee4, { of: 5, dur: 0.6, lean: 0.6 });
      if (hot) fx.scatter(FLAME, x, 0.4, z, 14, [0xff8a2a, 0xffc45a], 5, { r, up: 1.1, g: -2, l0: 0.35, l1: 0.7, s0: 0.5, s1: 1 });
      else fx.scatter(PETAL, x, 0.6, z, 26, BLOSSOM, 8, { r: r * 0.7, up: 0.9, g: 1.8, s0: 0.35, s1: 0.7 });
    },
    sweep(fx, o, yaw, r, half, dir, e) {
      const hot = e.phase > 1;
      if (hot) {
        // charred wood, and what is eating it
        fx.arc(o.x, 1.2, o.z, yaw, r, 2 * half, dir, 0x120604, 0xb8420c, { dur: 0.45, inner: 0.4 });
        fx.arc(o.x, 0.5, o.z, yaw, r * 0.86, 2 * half, dir, 0x1a0602, 0x7a2408, { dur: 0.5, al: 0.7, inner: 0.4, tilt: 0.05 });
        for (const [q, h, dur] of [[0.95, 3.8, 0.62], [0.74, 2.6, 0.75]]) fx.rise(o, yaw, r * q, half, h, 0x2a0602, 0xff6a14, 4, dir, dur, 0.25);
        fx.strew(FLAME, 12, rim(o, yaw, r * 0.9, half), 1.4, [0xff8a2a, 0xffc45a], 2.6, { push: 2.5, up: 1.4, g: -3, l0: 0.3, l1: 0.7, s0: 0.3, s1: 0.7 }); // what tears off
        return;
      }
      // tines: several lines, none of them level with another
      for (let i = 0; i < 3; i++)
        fx.arc(o.x, 0.45 + i * 0.6, o.z, yaw, r * (1 - i * 0.1), 2 * half, dir, 0x9c2f58, [0xffc2d4, 0xff9fbd, 0xffd9e4][i], { dur: 0.4 + i * 0.08, al: 0.95 - i * 0.2, inner: 0.45 + i * 0.1, tilt: (i - 1) * 0.05 });
      const at = rim(o, yaw, r * 0.78, half);
      fx.strew(PETAL, 34, at, 0.8, BLOSSOM, 2.5, { push: 8, g: 1.5, s0: 0.35, s1: 0.7 });
    },
  },
};
// everybody else in the roster, until somebody writes them their own
const COMMON = {
  stuff: 2, a: 0x6e4c22, b: 0xffe6ae, bolt: 0,
  land(fx, x, z, r) {
    ground(fx, x, z, r, this.a, this.b);
    fx.sparks(x, 0.4, z, 14, [GOLD, CREAM], 12);
  },
  lane(fx, a, b, w, yaw, len) {
    fx.lance(a.x, a.z, yaw, len, w, this.a, this.b, { dur: 0.48 });
    fx.ridge(a.x, a.z, yaw, len, w, { n: min(9, round(len / 2)), s: 0.5 });
    fx.strew(DUST, 7, along(a, b), 0.3, [0xd9cdc0], 2, { g: 0, s0: 1.2, s1: 2.2, l0: 0.4, l1: 0.8 });
  },
  sweep(fx, o, yaw, r, half, dir) {
    fx.arc(o.x, 1.1, o.z, yaw, r, 2 * half, dir, this.a, this.b);
  },
};

// Warm wax, paper, brass and cold glass share the same impact time and
// footprint as the common moves. Keep their debris clear of the next cue.
function material(a, b, stuff, particle, bolt = 0) {
  const colours = [b, CREAM, a];
  return {
    ...COMMON, a, b, stuff, bolt, bits: [particle, colours],
    land(fx, x, z, r) {
      if (stuff === 2) ground(fx, x, z, r, a, b, { heave: 4, dust: b });
      else {
        fx.blast(x, z, r, a, b);
        fx.ring(x, z, r, b, 0.38);
      }
      fx.scatter(particle, x, 0.3, z, 13, colours, 4, { r: r * 0.64, l0: 0.26, l1: 0.72, up: 1.3 });
    },
    lane(fx, from, to, width, yaw, len) {
      fx.lance(from.x, from.z, yaw, len, width, a, b, { dur: 0.36 });
      fx.strew(particle, 17, along(from, to), 0.45, colours, 3, { r: width * 0.4, l0: 0.28, l1: 0.72 });
    },
    sweep(fx, o, yaw, r, half, dir) {
      fx.arc(o.x, 1.1, o.z, yaw, r, 2 * half, dir, a, b);
      fx.strew(particle, 14, rim(o, yaw, r, half), 1, colours, 3, { push: 3, l0: 0.27, l1: 0.61 });
    },
  };
}
Object.assign(KIN, {
  wick: material(0x641c0e, 0xff9844, 0, FLAME),
  bailiff: material(0x58340c, 0xffcc76, 2, DROP),
  snuffer: material(0x46362f, 0xff9659, 2, SPARK),
  uncounted: material(0x422049, 0xf8d6ab, 1, FEATHER),
  precentor: material(0x2e326b, 0x93e4ff, 1, SPARK),
  clapper: material(0x543026, 0xffc263, 2, SPARK),
  soloist: material(0x2b125a, 0xa8caff, 3, DROP, 3),
  rest: material(0x281945, 0xc6a7ff, 3, PETAL),
});

const kin = (e) => KIN[e.who] ?? COMMON,
  move = (e) => e.m?.court?.move;
export const boltOf = (e) => kin(e).bolt;
export const inkOf = (e) => [kin(e).a, kin(e).b];

// whatever goes up while this one strikes is made of what they are made of
function using(g, e, blow) {
  g.fx.stuff = kin(e).stuff;
  blow(kin(e), g.fx);
  g.fx.stuff = undefined;
}

export function land(g, e, x, z, r) {
  using(g, e, (k, fx) => k.land(fx, x, z, r, e, move(e)));
}
export function strike(g, e, a, b, w) {
  using(g, e, (k, fx) => (k.lane ?? COMMON.lane).call(k, fx, a, b, w, atan2(b.x - a.x, b.z - a.z), hypot(b.x - a.x, b.z - a.z), e, move(e)));
}
export function sweep(g, e, o, yaw, r, half, dir = 1) {
  using(g, e, (k, fx) => k.sweep(fx, o, yaw, r, half, dir, e));
}
// What a body leaves behind it while it is thrown across the floor. Call every frame.
export function wake(g, e, yaw, dt, w = 1) {
  const fx = g.fx, k = kin(e), sx = sin(yaw), sz = cos(yaw);
  // what he pushes ahead of him, for as long as somebody keeps calling
  const bow = (e.bow ??= { yaw, w });
  Object.assign(bow, { yaw, w, on: g.time });
  if (k.bow !== null && (!bow.it || bow.it.dead))
    bow.it = fx.add(null, 1e9, () => {
      const old = g.time - bow.on, q = bow.yaw;
      if (old > 0.25) return fx.kill(bow.it);
      fx.wall(e.x + sin(q), e.z + cos(q), q, 2.7, bow.w * 1.4 + 1, 2.5 + 0.25 * sin(g.time * 40), 0.2 + old * 2, k.a, k.b, 1 - old * 4, 0.3, k.bow ?? k.stuff);
    });
  if ((e.wakeT = (e.wakeT ?? 0) - dt) > 0) return;
  e.wakeT = 0.045;
  if (e.who === 'stag') {
    e.hoof = !e.hoof;
    if (e.hoof) fx.crack(e.x - sx * 2 + sz * rand(-1, 1), e.z - sz * 2 - sx * rand(-1, 1), rand(1, 1.5), 1, 0.2, 0xffb45a);
    shed(g, e, 2.4, 3, 5);
  }
  for (const s of [-1, 1])
    fx.mote(e.x + sz * s * w, 0.35, e.z - sx * s * w, { vx: sz * s * 3 - sx * 2, vz: -sx * s * 3 - sz * 2, vy: rand(0.1, 0.5), k: DUST, c: 0xc4b5a4, s: rand(0.8, 1.6), l: rand(0.3, 0.6), al: 0.5, drag: 3 });
  const x = e.x, z = e.z;
  if (k.bow === null) {
    fx.shards(x + sx * w, 0.3, z + sz * w, 4, [0xe6dac6, 0xa8977f, 0x6b5a48], 5, sx * 6, sz * 6);
    for (const s of [-1, 1]) fx.spike(x + sx * w * 0.7 + sz * s * w, z + sz * w * 0.7 - sx * s * w, rand(0.6, 0.9), 0, { slab: 1, yaw: yaw - s * 1.2, lean: 0.6, hold: 0.3, tone: MARBLE });
    return;
  }
  fx.lance(x - sx * 2.2, z - sz * 2.2, yaw, 4.4, w * 2, k.a, k.b, { dur: 0.26, y: 0.5 + rand(1), al: 0.75 });
}
// the instant a charge is let go: the whole lane goes dark behind them
export function ram(g, e, yaw, len, w) {
  const { a, b } = kin(e);
  g.fx.lance(e.x - sin(yaw), e.z - cos(yaw), yaw, len + 2, w * 1.7, a, b, { dur: 0.6, y: 0.3 });
}
// and when it finds somebody
export function gore(g, e, yaw) {
  const { a, b } = kin(e), x = e.x + sin(yaw) * 2, z = e.z + cos(yaw) * 2;
  g.fx.blast(x, z, 3.6, a, b, 0.45);
  if (e.who === 'banquet') sweep(g, e, e, yaw, 5, 1);
}
const BITS = { doves: [FEATHER, IVORY], aurelienne: [FEATHER, IVORY], parasol: [PETAL, DARK], guest: [DROP, WATER], widow: [PETAL, [...BLOSSOM, 0x3a1a34]], pippin: [PETAL, BLOSSOM], gleaner: [STRAW, STRAWS], banquet: [PETAL, [0xfff6e0, 0xffd98a, 0xb93050]], stag: [PETAL, BLOSSOM] };
// a cloud of what they are made of. big: how much of them there is left to let go
export function shed(g, e, y, n, sp = 6, o = {}) {
  const b = BITS[e.who] ?? kin(e).bits;
  if (b) g.fx.scatter(b[0], e.x, y, e.z, n, b[1], sp, { r: 1.2, g: b[0] === DROP ? 13 : 1.6, s0: b[0] === DROP ? 0.16 : 0.4, s1: b[0] === DROP ? 0.4 : 0.9, l0: 1, l1: 2, ...o });
  else g.fx.sparks(e.x, y, e.z, n, [GOLD, CREAM], sp * 2);
}
// just before the end it all runs back to them
export function gather(g, e, r = 5) {
  const [k, cols] = BITS[e.who] ?? kin(e).bits ?? [SPARK, [GOLD, CREAM]];
  for (let i = 0; i < 3; i++) {
    const a = rand(TAU), v = r / 0.55;
    g.fx.mote(e.x + sin(a) * r, rand(0.2, 1), e.z + cos(a) * r, { k, c: cols[i % cols.length], vx: -sin(a) * v, vz: -cos(a) * v, vy: rand(0.5, 2.5), drag: 0.4, s: k === DROP ? rand(0.2, 0.4) : rand(0.4, 0.8), l: 0.5 });
  }
}
// they come in, or come back angrier
export function herald(g, e, r = 6) {
  const { a, b } = kin(e), fx = g.fx;
  fx.blast(e.x, e.z, r, a, b, 0.7);
  fx.crest(e.x, e.z, r * 0.25, r, 2.2, a, b, { dur: 0.75, lean: 0.35, of: kin(e).stuff });
  shed(g, e, 2, 24, 8, { up: 1 });
}
// how each of them goes, once there is nothing left to stand up
const LAST = {
  pascal(fx, x, z) {
    fx.heave(x, z, 5.5, 14, MARBLE, 0.24);
    fx.crack(x, z, 5.5, 2.4, 1, GOLD);
    fx.shards(x, 1.4, z, 30, [0xe6dac6, 0xa8977f, GOLD], 11);
    fx.dust(x, z, 18, 4);
  },
  doves(fx, x, z) {
    fx.gust(x, z, 0, 7, TAU, 0xb8ab9b, 0xffffff, { layers: 3, dur: 0.9 });
    fx.scatter(FEATHER, x, 1, z, 60, IVORY, 11, { r: 1.5, up: 1.6, g: 1.1, drag: 1.7, s0: 0.5, s1: 1.2, l0: 1.6, l1: 3 });
  },
  parasol(fx, x, z) {
    fx.crest(x, z, 6, 0.4, 3.4, 0x2b1246, 0xc9a2ff, { of: 3, dur: 0.7, lean: -0.4 }); // it folds
    for (let i = 0; i < 8; i++) fx.lance(x + sin(i * PI / 4) * 6, z + cos(i * PI / 4) * 6, i * PI / 4 + PI, 6, 0.9, 0x2b1246, i % 2 ? 0xffe2a0 : 0xe2ccff, { dur: 0.6, y: 0.8 });
    fx.pool(x, z, 3.4, 2.2, 0x140a22);
  },
  guest(fx, x, z) {
    fx.crest(x, z, 0.5, 5.5, 3.6, 0x2f6f96, 0xe2f7ff, { of: 0, dur: 1, lean: 0.3 });
    fx.crest(x, z, 0.3, 1.6, 6.5, 0x4a94bc, 0xffffff, { of: 0, dur: 0.8, lean: 0.1 });
    fx.splat(x, z, 6, 0x2c5a68, 0xd6f3ff, 1.7); // the whole basin, all at once
    for (let i = 0; i < 3; i++) fx.ring(x, z, 5 + i * 3, 0xbfeeff, 0.6 + i * 0.3, 0.06, 0.1);
    fx.scatter(DROP, x, 3, z, 40, WATER, 10, { r: 1, up: 1.1, g: 13, drag: 0.6, s0: 0.2, s1: 0.5, l0: 0.7, l1: 1.3 });
  },
  widow(fx, x, z) {
    for (let i = 0; i < 7; i++) fx.lance(x, z, i * 0.9 + 0.3, 6.5, 0.55, 0xa8701e, 0xfff3cf, { dur: 0.7 + i * 0.05, y: 0.3 + (i % 3) * 0.6 }); // every thread she had
    fx.crest(x, z, 0.8, 4.6, 1.8, 0x22101f, 0x8c5a86, { of: 3, dur: 0.9, lean: 0.8 });
  },
  pippin(fx, x, z) {
    fx.heave(x, z, 4.2, 11, EARTH, 0.26);
    fx.crest(x, z, 0.8, 4.4, 2, 0x6e452a, 0xe8bd86, { of: 2, dur: 0.6, lean: 0.6 });
    fx.scatter(PETAL, x, 1.2, z, 40, BLOSSOM, 10, { r: 1, up: 1.4, g: 1.6, l0: 1.4, l1: 2.6 });
  },
  gleaner(fx, x, z) {
    fx.splat(x, z, 4.4, 0x2a1a0a, 0xd2a464, 2); // turned earth, and stubble
    for (let i = 0; i < 5; i++) {
      const f = i * 1.26 + rand(0.5), d = rand(2.4, 4);
      fx.groove(x + sin(f) * d, z + cos(f) * d, f, rand(0.8, 1.7), rand(3, 5.5), 0x2a1a0a, 0xd2a464, 2, 2);
    }
    fx.crest(x, z, 0.8, 6, 3.4, 0x8a5f1c, 0xffe49a, { of: 1, dur: 0.9, lean: 0.35 });
    fx.splat(x, z, 2.2, 0xc9720e, 0xfff0b8, 2.2); // what was in the basket
    for (let i = 0; i < 36; i++) {
      // straw goes up in a screw
      const a = i * 0.7;
      fx.mote(x + sin(a) * 1.6, i * 0.12, z + cos(a) * 1.6, { k: STRAW, c: STRAWS[i % 3], vx: cos(a) * 6, vz: -sin(a) * 6, vy: 7, g: 3.5, drag: 1.2, s: rand(0.6, 1.1), l: rand(1.2, 2) });
    }
    fx.gust(x, z, 0, 6.5, TAU, 0xb98a2c, 0xf6dc94, { layers: 3, dur: 0.9 });
    fx.scatter(STRAW, x, 0.8, z, 54, STRAWS, 11, { r: 1.5, up: 1.4, g: 3, l0: 1, l1: 2.2 });
  },
  banquet(fx, x, z) {
    fx.splat(x, z, 3.8, 0x561440, 0xffb9b0, 2.4);
    fx.crest(x, z, 5, 0.8, 2.6, 0x8c1c3c, 0xffe7c2, { of: 3, dur: 0.55, lean: -0.5 });
    fx.shards(x, 1.4, z, 34, [0xfff6e0, 0xffd98a, 0xe9dcc6], 12);
  },
};
// the last of them. It goes up, the ground remembers it, and what they were comes down slowly
export function pass(g, e) {
  const { a, b, stuff } = kin(e), fx = g.fx, { x, z } = e;
  fx.flash(GLOWDOT, x, 1.6, z, 0, 7, 6, 0.24, b, 0xffffff); // the body goes under cover of this
  fx.blast(x, z, 7, a, b, 0.9);
  if (LAST[e.who]) LAST[e.who](fx, x, z);
  else {
    fx.crest(x, z, 0.6, 5.5, 3.2, a, b, { dur: 0.85, lean: 0.3, of: stuff });
    fx.beam(x, z, 0.8, b, 0.9, 10);
    fx.seal(x, z, 4.2, 1.6, b);
  }
  fx.sparks(x, 1.6, z, 28, [b, 0xffffff], 17);
  shed(g, e, 2.2, 34, 9, { up: 1.1, r: 1.6, l0: 1.6, l1: 3 });
}
