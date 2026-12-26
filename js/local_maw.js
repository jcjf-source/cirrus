// The Orchard Maw (tools/maw.mjs): how it breathes, walks on its roots, bites and chews. M.chew: true, or how long still, while it is eating;
// M.court.move === 'chew' says the same.
import { clamp, damp } from './gfx.js';
import { smooth, spring } from './limbs.js';

const { sin, cos, max, min, abs, PI } = Math, TAU = 2 * PI;
// how far a root has got through its step: from 1 back to -1 on the ground, and then forward again through the air
const DUTY = 0.62, foot = (p) => (p < DUTY ? 1 - (2 * p) / DUTY : -cos(((p - DUTY) / (1 - DUTY)) * PI)), air = (p) => (p < DUTY ? 0 : sin(((p - DUTY) / (1 - DUTY)) * PI));

const PETALS = [['pUR', -0.1, -0.2, 0.2, 0.3, 0.4, -0.15], ['pUL', 0.14, -0.22, 0.24, 0.3, -0.25, 0.15], ['pDL', 0.1, 0.13, 0.05, -0.3, -0.25, 0.1], ['pDR', -0.12, 0.15, 0.06, -0.3, 0.35, -0.1]];

export default {
  size: 1.08, h: 2.1, reach: 3.2, pace: 1.3, stride: 0.95, look: { trim: 0xb98f45, vein: 0, hone: 0.5 },
  start(h) {
    const s = () => ({ x: 0, v: 0 });
    // jaw: 0 as it was sculpted, 0.8 shut. pitch, roll: of the egg on its roots; fwd, up: where it is; shut: the petals round the pear
    h.f = { jaw: s(), pitch: s(), roll: s(), fwd: s(), up: s(), shut: s(), slide: s() };
    h.roots = h.rig.turn.map((d, i) => { const a = (d * PI) / 180; return { a: h.j[`r${i}a`], b: h.j[`r${i}b`], A: h.rest[`r${i}a`], B: h.rest[`r${i}b`], x: sin(a), z: cos(a), off: (i * 4) / 9 }; });
    h.steps = Math.random();
    h.chew = 0;
  },
  move(h, t, dt, a) {
    const { j: J, rest: R, f, M, go, at, since, seed } = h, chews = !!M.chew || M.court?.move === 'chew';
    h.chew = damp(h.chew, chews ? 1 : 0, 6, dt || 1);
    // it draws back and gapes while the petals close over the pear; then it is all let go at once
    const wind = a > 0 && since > 0.4 ? smooth(0, 0.7, a) : 0, held = since < 0.5 ? 1 - smooth(0.26, 0.5, since) : 0, eat = h.chew * (1 - held),
      breath = sin(t * 1.7 + seed), bite = 0.5 + 0.5 * sin(t * 13.5), stiff = held ? 900 : 90, slack = held ? 42 : 12, tremble = 0.018 * smooth(0.72, 1, a) * sin(t * 61);
    const jaw = held ? 0.87 : 0.13 + 0.05 * breath + 0.07 * go * sin(h.steps * 2 * TAU) - 0.4 * wind + eat * (0.27 + 0.36 * bite);
    spring(f.jaw, jaw, stiff, slack, dt);
    spring(f.pitch, held ? 0.3 : 0.015 * breath + 0.045 * at.ahead * go - 0.3 * wind + eat * 0.05 * sin(t * 6.7), held ? 520 : 70, held ? 34 : 10, dt);
    spring(f.fwd, held ? 0.24 : -0.12 * wind, held ? 560 : 70, held ? 36 : 12, dt);
    spring(f.up, held ? 0.04 : 0.05 * wind + 0.03 * go - 0.05 * eat, 120, 14, dt);
    spring(f.roll, 0.07 * go * sin(h.steps * TAU) - 0.05 * at.turn * 0.4, 80, 9, dt);
    spring(f.slide, eat * 0.05 * sin(t * 6.7 + 1), 120, 14, dt);
    spring(f.shut, held ? 0.55 : max(wind, 0.75 * eat), held ? 260 : 60, held ? 24 : 13, dt);

    // it swells as it breathes, and is pressed flat when the jaw comes down
    const press = eat * 0.035 * (bite - 0.5) + 0.05 * held * sin(min(1, since / 0.22) * PI) - 0.035 * wind;
    // it goes at them roots and all: only a little of it is the egg on its roots
    J.ground.position.set(R.ground.x, R.ground.y + 0.07 * held * sin(min(1, since / 0.16) * PI), R.ground.z + 0.85 * f.fwd.x);
    J.egg.position.set(R.egg.x, R.egg.y + f.up.x + 0.024 * go * abs(sin(h.steps * TAU)), R.egg.z + 0.15 * f.fwd.x);
    J.egg.rotation.set(f.pitch.x + tremble, 0, f.roll.x + tremble);
    J.egg.scale.set(1 + press * 0.6 + 0.006 * breath, 1 - press, 1 + press * 0.6 + 0.006 * breath);
    J.jaw.rotation.set(clamp(f.jaw.x, -0.36, 0.88), f.slide.x, 0.4 * f.slide.x);

    // the pear beats like a heart, faster when it is about to bite
    h.beat = ((h.beat ?? 0) + dt * (0.8 + 1.5 * wind + 0.7 * eat)) % 1;
    const beat = max(0, sin(h.beat * TAU)) ** 3 + 0.6 * max(0, sin(h.beat * TAU - 1.1)) ** 3, q = f.shut.x, w = 0.05 * sin(t * 1.3 + seed), w2 = 0.05 * sin(t * 1.1 + seed + 2);
    J.pear.scale.setScalar(1 + 0.035 * beat - 0.12 * q);
    J.pear.rotation.set(0.05 * breath, 0.08 * sin(t * 0.7), 0.04 * sin(t * 0.9));
    // the petals go round it like the leaves of a shutter
    for (const [n, x, y, z, rx, rz, sway] of PETALS) {
      J[n].position.set(R[n].x + x * q, R[n].y + y * q, R[n].z + z * q);
      J[n].rotation.set(rx * q + (rx > 0 ? w : w2), sway * q, rz * q);
    }
    h.glow.color.setScalar(0.78 + 0.16 * beat + 0.75 * wind + (since < 0.3 ? 0.8 * (1 - since / 0.3) : 0));

    // the roots step in turn, each kept where it is put while the egg goes over it
    const pace = Math.hypot(at.ahead, at.aside), spin = clamp(at.turn, -3, 3), on = max(go, min(0.7, abs(spin) * 0.5));
    h.steps = (h.steps + (dt * pace) / (h.k.stride * h.root.scale.x) + dt * abs(spin) * 0.35 * (1 - go)) % 1;
    const half = (0.5 * h.k.stride * DUTY) / h.k.size, dx = pace > 0.05 ? at.aside / pace : 0, dz = pace > 0.05 ? at.ahead / pace : 0;
    h.roots.forEach(({ a: top, b: end, A, B, x, z, off }, i) => {
      const p = (h.steps + off) % 1, s = foot(p) * half, up = air(p) * on, turn = foot(p) * spin * 0.13 * (1 - go),
        // drawn in under it before the bite, thrust out behind by it
        out = -0.09 * wind + held * 0.1 * -z + 0.02 * sin(t * 1.1 + i * 2.3) * h.calm, live = 0.05 * sin(t * 0.8 + i * 1.7) * h.calm;
      top.position.set(A.x + 0.35 * s * dx * go, A.y + 0.05 * up, A.z + 0.35 * s * dz * go);
      top.rotation.y = 0.5 * turn;
      end.position.set(B.x + 0.65 * s * dx * go + out * x, B.y + 0.16 * up + 0.05 * wind, B.z + 0.65 * s * dz * go + out * z);
      // its end trails as it is lifted, and wanders when there is nothing to do
      const lift = 0.3 * up - 0.05 * wind;
      end.rotation.set(lift * z, turn + live, -lift * x);
    });
  },
};
