// The Choir Stall: a pew that walks on four clawed legs, with a choir of five carved into its back. Sculpted in tools/stall.mjs, its bones are in
// js/localrig.js, and what they hang from is js/creature.js. It reads M.atk and M.move:
//   'blow'    it rears, and comes down with both of its fore feet
//   'step'    it goes down on its legs, and lunges a row forward
// M.plant (0 to 1): how firmly its feet are set, M.sing (0 to 1): how loudly it sings, M.lame (0 to 1): its legs were struck, and give
import { GLOW, clamp, damp, lerp } from './gfx.js';
import { smooth, spring } from './limbs.js';

const { sin, cos, atan2, acos, hypot, max, PI, floor } = Math, TAU = PI * 2;
// the angle of a bone that points from one place to another, from straight down
const lean = (y, z) => atan2(-z, -y), s0 = () => ({ x: 0, v: 0 });
// fore and hind, right and left: at a walk each foot goes with the one across from it
const LEGS = [['FR', -1, 1, 0], ['FL', 1, 1, 0.5], ['HR', -1, -1, 0.55], ['HL', 1, -1, 0.05]];
const STRIDE = 0.76; // as long as its legs are, before it is made larger

export default {
  size: 1.5, h: 3.9, reach: 3.4, pace: 0.9, stride: STRIDE * 1.5, look: { trim: 0xb98f45, vein: 0, hone: 0.5 },
  start(h) {
    const R = h.rest;
    Object.assign(h, { f: { up: s0(), low: s0(), roll: s0(), sway: s0(), swing: s0(), flap: s0() }, song: 0, set: 0 });
    h.legs = LEGS.map(([n, s, d, ph]) => {
      const k = R['k' + n], a = R['a' + n], hip = R['h' + n];
      return { n, s, d, ph, hip, l1: hypot(k.y, k.z), r1: lean(k.y, k.z), l2: hypot(a.y, a.z), r2: lean(a.y, a.z), y: R.body.y + hip.y + k.y + a.y, z: R.body.z + hip.z + k.z + a.z };
    });
  },
  move(h, t, dt, a) {
    const { M, j: J, f, at, rest: R, since, seed } = h, blow = M.move !== 'step', wind = since > 0.5 && a > 0 && a < 0.9 ? smooth(0, 0.7, a) : 0, hit = since < 0.7 ? 1 - smooth(0.25, 0.7, since) : 0;
    h.set = damp(h.set, M.plant ?? 0, 9, dt);
    h.song = damp(h.song, max(M.sing ?? 0, 0.8 * wind, hit), 9, dt);
    const lame = M.lame ?? 0, go = h.go * (1 - 0.7 * h.set),
      up = spring(f.up, blow ? wind - 0.35 * hit : 0, blow && hit ? 320 : 70, blow && hit ? 24 : 13, dt), // how far it rears
      low = spring(f.low, 0.1 * h.set + (blow ? 0.06 * hit : 0.17 * wind) + 0.12 * lame, 120, 14, dt),
      step = sin(h.ph * TAU * 2), roll = spring(f.roll, 0.05 * go * sin(h.ph * TAU) + 0.12 * lame - at.turn * 0.02, 70, 9, dt), pitch = -0.32 * up + (blow ? 0 : -0.07 * wind + 0.09 * hit) - 0.012 * clamp(at.ahead, -3, 5);
    // old wood: it creaks, and everybody in it breathes in before they sing
    const by = R.body.y - low + 0.03 * go * step + 0.16 * max(0, up) + 0.006 * sin(t * 1.7 + seed), bz = R.body.z - 0.16 * up + (blow ? 0 : -0.12 * wind + 0.1 * hit);
    J.body.position.set(0, by, bz);
    J.body.rotation.set(pitch + 0.01 * sin(t * 1.7 + seed), 0.03 * go * sin(h.ph * TAU + 1), roll + 0.012 * sin(t * 31) * h.song);
    const cp = cos(pitch), sp = sin(pitch);
    for (const L of h.legs) {
      // on the ground, going back as fast as it goes forward, or carried through the air
      let p = h.ph + L.ph; p -= floor(p);
      const duty = 0.62, half = 0.5 * duty * STRIDE * go * (at.ahead < -0.2 ? -1 : 1), u = (p - duty) / (1 - duty);
      let y = L.y + (p < duty ? 0 : 0.2 * go * sin(PI * u)), z = L.z + (p < duty ? half * (1 - (2 * p) / duty) : half * (2 * smooth(0, 1, u) - 1)), curl = p < duty ? 0 : 0.5 * go * sin(PI * u);
      z += L.d * 0.07 * h.set;
      if (L.d > 0) { const e = max(0, up); y += 0.5 * e; z += 0.12 * e + 0.12 * (blow ? hit : 0); curl += 0.7 * e; }
      const hy = by + L.hip.y * cp - L.hip.z * sp + L.s * 0.72 * sin(J.body.rotation.z), hz = bz + L.hip.y * sp + L.hip.z * cp, dy = y - hy, dz = z - hz,
        d = clamp(hypot(dy, dz), 0.12, (L.l1 + L.l2) * 0.995), k = acos(clamp((L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d), -1, 1)), r1 = lean(dy, dz) - L.d * k,
        q = d / (hypot(dy, dz) || 1), r2 = lean(dy * q + L.l1 * cos(r1), dz * q + L.l1 * sin(r1));
      J['h' + L.n].rotation.x = r1 - L.r1 - pitch;
      J['k' + L.n].rotation.x = r2 - L.r2 - (r1 - L.r1);
      J['a' + L.n].rotation.x = L.d * curl - (r2 - L.r2);
      J['h' + L.n].rotation.z = -J.body.rotation.z + L.s * (0.05 * h.set + 0.1 * lame);
    }
    // what hangs from it hangs straight down, and is late
    const swing = spring(f.swing, clamp(-at.ahead * 0.16, -0.6, 0.6) + 0.5 * hit, 26, 2.2, dt), side = spring(f.sway, clamp(-at.aside * 0.12 - at.turn * 0.1, -0.5, 0.5), 24, 2.2, dt);
    J.c1.rotation.set(swing - pitch + 0.05 * sin(t * 1.5 + seed), 0, side - roll + 0.05 * sin(t * 1.2));
    J.c2.rotation.set(swing * 0.9 - pitch + 0.05 * sin(t * 1.4 + 2 + seed), 0, side - roll + 0.05 * sin(t * 1.1 + 1));
    J.drape.rotation.x = clamp(spring(f.flap, clamp(at.ahead * 0.1, -0.15, 0.4) - 0.3 * hit, 50, 6, dt) - pitch, -0.7, 0.5) + 0.03 * sin(t * 1.9 + seed);
    // fire in every mouth
    J.sing.scale.setScalar(h.song < 0.02 ? 0.001 : 1);
    J.sing.scale.y *= lerp(0.96, 1.04, 0.5 + 0.5 * sin(t * 17));
    h.glow.color.setScalar(GLOW * (0.86 + 0.05 * sin(t * 13 + seed) * sin(t * 5.3) + 0.4 * h.song));
  },
};
