// How the locals of the Thousand Lamps and the Choir Stair stand, walk and strike: the KINDS of js/locals.js for realms three and four, fetched with
// their realm. Those with hands move as js/host.js has them; the Choir Stall is a creature of its own (js/local_stall.js).
import { T, GLOW, clamp, damp, lerp } from './gfx.js';
import { REST } from './host.js';
import { V, smooth, spring } from './limbs.js';
import { rigOf } from './localrig.js';
import stall from './local_stall.js';

const { sin, cos, max, min, abs, PI } = Math;
const pose = (o, from = REST) => ({ ...from, ...o }), look = { trim: 0xb98f45, vein: 0, hone: 0.5 };
const QA = new T.Quaternion(), QB = new T.Quaternion(), QG = new T.Quaternion(), E = new T.Euler(), A = V(), B = V(), Y = V(), POLE = V(), FREE = V();
// from the space he stands in to that of his chest
const chestward = (h, v) => v.applyQuaternion(QG.copy(h.hips.quaternion).invert()).sub(h.torso.position).applyQuaternion(QG.copy(h.torso.quaternion).invert());
// what undoes the lean of his chest, so that whatever hangs from it hangs straight down
const plumb = (h) => QB.copy(h.hips.quaternion).multiply(h.torso.quaternion).invert();
const flicker = (h, t, k = 0) => h.glow.color.setScalar(GLOW * (0.86 + 0.05 * sin(t * 1.6 + h.f.seed) + 0.06 * sin(t * 13 + h.f.seed) * sin(t * 5.3) + k));
const s0 = () => ({ x: 0, v: 0 });

// px py pz: the vat, from the middle of his hips, whichever way he leans. p: how far it is tipped away from him
const porter = (() => {
  const base = pose({ a: 0, p: 0, r: 0, lh: 0 }),
    rest = pose({ px: 0, py: 0.1, pz: 0.8, p: 0.1, r: 0.05, ln: 0.06, cr: 0.06, st: 0.1, hz: -0.06 }, base),
    walk = pose({ ln: 0.12, cr: 0.09, py: 0.12 }, rest);
  return {
    size: 1.36, h: 3.2, odd: 0.1, slow: 1, empty: true, look, rest, walk,
    moves: {
      // up over his head and out: cold wax over everything before him
      spill: { wind: pose({ py: 0.34, pz: 0.78, p: -0.3, ln: -0.2, cr: 0.02, hz: -0.14, st: 0.26, hd: -0.05 }, rest), hit: pose({ py: 0.36, pz: 1.0, p: 1.75, ln: 0.22, cr: 0.16, hz: 0.16, st: 0.34 }, rest), t: 0.24, hold: 1.1 },
      blow: { wind: pose({ py: 0.12, pz: 0.7, p: -0.1, ln: -0.12, hz: -0.14, cr: 0.08, st: 0.26 }, rest), hit: pose({ py: 0.06, pz: 1.12, p: 0.35, ln: 0.3, hz: 0.18, cr: 0.16, st: 0.34 }, rest), t: 0.13, hold: 0.45 },
    },
    start(h) { Object.assign(h.f, { slop: s0(), slip: s0(), l1: s0(), l2: s0() }); },
    extra(h, t, dt) {
      const { j: J, p, f } = h, g = J.gear, step = h.go * sin(h.ph * 12.566);
      A.set(p.px + 0.02 * sin(h.ph * 6.283) * h.go, p.py + 0.012 * sin(t * 1.8) + 0.02 * step, p.pz).add(h.hips.position);
      g.position.copy(chestward(h, A.sub(h.hips.position)));
      g.quaternion.copy(plumb(h)).multiply(QG.setFromEuler(E.set(p.p, p.a + 0.4 * h.hips.rotation.y, p.r + 0.03 * sin(h.ph * 6.283) * h.go)));
      spring(f.slop, clamp(-0.5 * p.p - 0.05 * step, -0.16, 0.16), 50, 3, dt);
      spring(f.slip, clamp(-0.05 * sin(h.ph * 6.283) * h.go, -0.16, 0.16), 44, 3, dt);
      J.lid.rotation.set(f.slop.x, 0, f.slip.x);
      const full = 1 - smooth(0.6, 1.5, p.p);
      J.lid.scale.setScalar(0.35 + 0.65 * full);
      J.lid.position.y = 0.22 - 0.26 * (1 - full);
      for (const [n, s] of [['R', -1], ['L', 1]]) {
        Y.set(0, 0, 1).applyQuaternion(g.quaternion);
        B.set(s * 0.33, -0.02, -0.02).applyQuaternion(g.quaternion).add(g.position);
        FREE.copy(B);
        h.arm(n, B, FREE, 0.6, POLE.set(s * 0.9, -0.4, -0.45), Y);
      }
    },
    last(h, t, dt, a) {
      const { j: J, f, p } = h, two = sin(h.ph * 12.566) * h.go;
      J.cage.rotation.set(0.02 * two, 0, 0.03 * sin(h.ph * 6.283) * h.go);
      for (const [n, k] of [['lamp1', 1], ['lamp2', 1.4]]) {
        spring(f[n === 'lamp1' ? 'l1' : 'l2'], clamp(f.train.x * 0.8 + 0.12 * two * k, -0.6, 0.7), 30 * k, 2.2, dt);
        J[n].quaternion.copy(plumb(h)).multiply(QG.setFromEuler(E.set(f[n === 'lamp1' ? 'l1' : 'l2'].x + 0.04 * sin(t * 1.3 * k), 0, -f.sway.x * 0.7 + 0.05 * sin(t * 1.1 * k))));
      }
      flicker(h, t, 0.3 * a);
    },
  };
})();

// he runs past you with the drum turning on his back, and strikes a light at the far end
const wickrunner = (() => {
  const rest = pose({ px: -0.4, py: 0.06, pz: 0.36, a: 0.5, p: 1.1, fx: 0.4, fy: 0.02, fz: 0.34, ln: 0.3, cr: 0.14, st: 0.16, hd: -0.12 }),
    walk = pose({ ln: 0.52, cr: 0.17, py: 0, pz: 0.3, st: 0.2, hd: -0.24 }, rest);
  return {
    size: 1.0, h: 2.85, odd: 0.5, rim: 0.6, look, rest, walk,
    moves: {
      // head down
      blow: { wind: pose({ px: -0.42, py: 0.0, pz: -0.1, fx: 0.42, fy: 0.12, fz: 0.44, tw: -0.36, ln: 0.5, cr: 0.32, hz: -0.14, st: 0.36, hd: -0.3 }, rest), hit: pose({ ln: 0.66, cr: 0.2, px: -0.44, pz: -0.16, fy: -0.1, fz: 0.2, st: 0.3, hd: -0.4 }, rest), t: 0.1, hold: 0.5 },
      // he turns round, holds the lighter to the wick and strikes it
      spark: { wind: pose({ px: -0.24, py: 0.3, pz: 0.46, a: 0.2, p: 1.4, fx: 0.42, fy: 0.62, fz: 0.2, tw: 0.2, ln: 0.12, cr: 0.16, st: 0.2, hd: 0.1 }, rest), hit: pose({ px: -0.16, py: -0.22, pz: 0.56, a: 0.2, p: 0.5, fx: 0.12, fy: -0.06, fz: 0.56, ln: 0.6, cr: 0.36, st: 0.3, hd: 0 }, rest), t: 0.1, hold: 0.55 },
    },
    start(h) { h.turn = 0; h.f.end = s0(); },
    last(h, t, dt, a) {
      const { j: J, f, M } = h;
      h.turn += dt * (5 * h.go + (M.paying ? 16 : 0));
      J.spool.rotation.x = h.turn;
      spring(f.end, clamp(f.train.x * 1.2 + 0.1 * sin(h.ph * 12.566) * h.go, -0.5, 1), 34, 3, dt);
      J.end.quaternion.copy(plumb(h)).multiply(QG.setFromEuler(E.set(f.end.x + 0.05 * sin(t * 1.4), 0, 0.05 * sin(t * 1.1) - f.sway.x * 0.6)));
      flicker(h, t, M.move === 'spark' ? 0.9 * a : 0.2 * a);
    },
  };
})();

// the shield on his left arm turns to face you, and the mace comes down over it
const waxknight = (() => {
  const rest = pose({ px: -0.46, py: 0.02, pz: 0.34, a: 0.25, p: 1.05, fx: 0.3, fy: 0.12, fz: 0.46, cr: 0.05, st: 0.12, tw: -0.12 }),
    walk = pose({ ln: 0.12, cr: 0.07, fy: 0.16 }, rest);
  return {
    size: 1.24, h: 3.1, odd: 0.25, slow: 1, shield: true, look, rest, walk,
    moves: {
      // over his head and down
      blow: { wind: pose({ px: -0.34, py: 0.72, pz: -0.08, a: 0.1, p: 2.0, fx: 0.32, fy: 0.2, fz: 0.5, tw: -0.5, ln: -0.16, cr: 0.03, hz: -0.1, st: 0.26 }, rest), hit: pose({ px: -0.1, py: -0.12, pz: 0.72, a: 0.1, p: -0.16, fx: 0.46, fy: 0.1, fz: 0.2, tw: 0.46, ln: 0.44, cr: 0.2, hz: 0.14, st: 0.36 }, rest), t: 0.12, hold: 0.55 },
      // down on one knee behind it, while the wax sets
      mend: { wind: pose({ px: -0.5, py: -0.1, pz: 0.1, p: 0.9, fx: 0.2, fy: -0.3, fz: 0.6, ln: 0.4, cr: 0.36, st: 0.3, hd: 0.2 }, rest), hit: pose({ px: -0.44, py: 0.1, pz: 0.3, p: 1.2, fx: 0.24, fy: 0.3, fz: 0.62, ln: -0.04, st: 0.2 }, rest), t: 0.16, hold: 0.5 },
    },
    last(h, t, dt, a) {
      const { j: J, p, f } = h, s = J.shield;
      // it hangs before his fist, upright, whichever way he leans
      s.quaternion.copy(plumb(h)).multiply(QG.setFromEuler(E.set(-0.1 + 0.5 * max(0, p.ln - 0.2), 0.24 - 0.5 * p.tw, 0.05 * sin(h.ph * 6.283) * h.go)));
      s.position.copy(J.haL.position).add(A.set(0.02, 0.04, 0.12).applyQuaternion(s.quaternion));
      flicker(h, t, 0.3 * a);
    },
  };
})();

// both hands before it, round a flame when it has one (M.carry). They are its own: neither holds a weapon
const lampthief = (() => {
  const rest = pose({ px: -0.42, py: -0.08, pz: 0.34, fx: 0.42, fy: -0.02, fz: 0.36, ln: 0.26, cr: 0.12, st: 0.12, hd: -0.05 }),
    walk = pose({ ln: 0.4, cr: 0.14, hd: -0.12 }, rest), held = { px: -0.17, py: 0.0, pz: 0.6, fx: 0.17, fy: 0.02, fz: 0.6 };
  return {
    size: 1.02, h: 2.75, odd: 1, empty: true, rim: 0.6, look, rest, walk,
    moves: {
      // both claws, down and together
      blow: { wind: pose({ px: -0.46, py: 0.6, pz: 0.12, fx: 0.46, fy: 0.62, fz: 0.12, ln: -0.12, cr: 0.06, hz: -0.1, st: 0.24, hd: 0.1 }, rest), hit: pose({ px: -0.1, py: -0.1, pz: 0.66, fx: 0.12, fy: -0.06, fz: 0.68, ln: 0.6, cr: 0.24, hz: 0.12, st: 0.34 }, rest), t: 0.1, hold: 0.4 },
      // held up to the blade it means to light
      light: { wind: pose({ px: -0.17, py: 0.14, pz: 0.4, fx: 0.17, fy: 0.16, fz: 0.4, ln: 0.02, cr: 0.16, st: 0.14 }, rest), hit: pose({ px: -0.18, py: 0.5, pz: 0.66, fx: 0.18, fy: 0.52, fz: 0.66, ln: 0.08, cr: 0, st: 0.2, hd: -0.2 }, rest), t: 0.16, hold: 0.5 },
    },
    start(h) { Object.assign(h.f, { swing: s0(), lurch: s0(), drop: s0(), has: 0 }); },
    extra(h, t, dt) {
      const { f, p, M } = h;
      f.has = damp(f.has, M.carry ? 1 : 0, 9, dt);
      if (f.has < 0.01 || M.move === 'light') return;
      for (const [n, x] of [['R', 'p'], ['L', 'f']]) {
        A.set(held[x + 'x'], held[x + 'y'] + 0.012 * sin(t * 2.1), held[x + 'z']).lerp(B.set(p[x + 'x'], p[x + 'y'], p[x + 'z']), 1 - f.has);
        h.arm(n, FREE.copy(A), FREE, 0, POLE.set(n === 'R' ? -0.8 : 0.8, -0.6, -0.4), Y.set(0, 0, 1));
      }
    },
    last(h, t, dt, a) {
      const { j: J, f } = h, two = sin(h.ph * 12.566) * h.go;
      spring(f.swing, clamp(f.train.x * 0.9 + 0.12 * two, -0.5, 0.6), 34, 2.4, dt);
      spring(f.lurch, clamp(-f.sway.x * 0.8 + 0.07 * sin(h.ph * 6.283) * h.go, -0.4, 0.4), 30, 2, dt);
      J.pack.rotation.set(0.6 * f.swing.x - 0.35 * h.p.ln + 0.02 * sin(t * 1.3), 0, 0.6 * f.lurch.x + 0.025 * sin(t * 1.1));
      // the lamp on its chain goes where the elbow goes
      J.lamp.position.copy(J.laR.position).add(A.set(0, -0.1, 0.04).applyQuaternion(plumb(h)));
      J.lamp.quaternion.copy(plumb(h)).multiply(QG.setFromEuler(E.set(f.swing.x + 0.05 * sin(t * 1.7), 0, f.lurch.x + 0.04 * sin(t * 1.5 + 1))));
      const g = J.gear;
      g.scale.setScalar(max(0.001, f.has * (1 + 0.08 * sin(t * 17) * sin(t * 6.1))));
      g.position.copy(J.haR.position).add(J.haL.position).multiplyScalar(0.5);
      g.quaternion.copy(plumb(h));
      flicker(h, t, 0.12 * f.has + 0.2 * a);
    },
  };
})();

// how a bone that is written flat goes with a hand: his hand as it rests, undone
const handed = (kind, n, bones) => {
  const R = rigOf(kind), F = R.FRAMES[R.BONES['ha' + n]], q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(...F.x), V(...F.y), V(...F.z))).invert();
  return { q, bones: bones.map((k) => [k, V(...R.FRAMES[R.BONES[k]].o).sub(A.set(...F.o))]) };
};
// one finger, two, three (M.count): on the third the choir sings
const prefect = (() => {
  const rest = pose({ px: -0.36, py: -0.04, pz: 0.3, a: 0.35, p: 0.75, fx: 0.4, fy: -0.02, fz: 0.22, cr: 0, st: 0.06, hd: 0.06 }),
    walk = pose({ ln: 0.05, p: 0.85 }, rest);
  let H;
  return {
    size: 1.2, h: 3.55, odd: 0.4, slow: 1, rim: 0.3, look, rest, walk,
    moves: {
      // his left hand goes up, and the count begins
      count: { wind: pose({ px: -0.3, py: 0.0, pz: 0.36, p: 1.2, fx: 0.5, fy: 0.84, fz: 0.24, tw: -0.08, ln: -0.06, hd: -0.05, st: 0.1 }, rest), hit: pose({ px: -0.34, py: 0.1, pz: 0.4, p: 0.9, fx: 0.24, fy: 0.42, fz: 0.62, tw: 0.2, ln: 0.14, st: 0.16 }, rest), t: 0.14, hold: 0.6 },
      // a rap with the fork
      blow: { wind: pose({ px: -0.42, py: 0.5, pz: 0.04, p: 1.9, tw: -0.4, ln: -0.06, st: 0.18 }, rest), hit: pose({ px: -0.12, py: 0.12, pz: 0.62, a: 0.15, p: 0.05, tw: 0.36, ln: 0.2, cr: 0.05, st: 0.24 }, rest), t: 0.11, hold: 0.45 },
    },
    start(h) { H ??= handed('prefect', 'L', ['f1', 'f2', 'f3']); Object.assign(h.f, { droop: s0(), up: [0, 0, 0] }); },
    // while he counts his elbow stays low, so that the hand stands up straight
    extra(h, t, dt, a) { if (h.M.move === 'count' && a > 0) h.arm('L', A.set(h.p.fx, h.p.fy + h.breath, h.p.fz), A, 0, POLE.set(0.8, lerp(-0.5, -1.2, smooth(0, 0.3, a)), -0.1), Y.set(0, 0, 1)); },
    last(h, t, dt, a) {
      const { j: J, f, M } = h;
      spring(f.droop, clamp(f.train.x * 0.9, -0.4, 0.6), 40, 5, dt);
      const down = plumb(h);
      for (const [n, s] of [['R', -1], ['L', 1]]) {
        J['sl' + n].position.copy(J['la' + n].position);
        J['sl' + n].quaternion.copy(down).multiply(QG.setFromEuler(E.set(f.droop.x + 0.03 * sin(t * 1.3 + s), 0, -f.sway.x * 0.6)));
      }
      const n = M.move === 'count' && (a > 0 || h.since < 0.6) ? (M.count ?? 0) : 0;
      QA.copy(J.haL.quaternion).multiply(H.q);
      H.bones.forEach(([k, o], i) => {
        const up = (f.up[i] = damp(f.up[i], n > i ? 1 : 0, 16, dt)), b = J[k];
        b.position.copy(o).applyQuaternion(QA).add(J.haL.position);
        // folded into the palm until it is counted
        b.quaternion.copy(QA).multiply(QG.setFromEuler(E.set((i - 1) * 0.34 * up, 0, -1.9 * (1 - up) * (M.move === 'count' ? smooth(0, 0.3, a) : 0))));
        J['g' + (i + 1)].scale.setScalar(max(0.001, up * (1 + 0.1 * sin(t * 11 + i))));
      });
      flicker(h, t, 0.5 * a);
    },
  };
})();

// over the ground, with the sheet between its hands: what is written on it lights up, and happens again
const page = (() => {
  const rest = pose({ px: -0.34, py: 0.02, pz: 0.46, fx: 0.34, fy: 0.08, fz: 0.44, w: 0.1, hd: 0.14 }),
    walk = pose({ ln: 0.26, w: 0.3, hd: 0 }, rest);
  return {
    size: 1.08, h: 3.2, empty: true, odd: 0.8, look, rest, walk, legs: [0.95, -0.1],
    floats: (t, a) => 0.34 + 0.07 * sin(t * 1.6) + 0.16 * a,
    moves: {
      // drawn in and read, then thrown open
      blow: { wind: pose({ px: -0.2, py: 0.3, pz: 0.42, fx: 0.2, fy: 0.34, fz: 0.42, ln: -0.08, w: -0.8, hd: 0.2 }, rest), hit: pose({ px: -0.46, py: 0.24, pz: 0.6, fx: 0.46, fy: 0.32, fz: 0.6, ln: 0.16, w: 1.1, hd: -0.12 }, rest), t: 0.12, hold: 0.55 },
    },
    start(h) { Object.assign(h.f, { wave: s0(), lit: 0 }); },
    last(h, t, dt, a) {
      const { j: J, f, M } = h, g = J.gear;
      A.copy(J.haR.position); B.copy(J.haL.position);
      g.position.copy(A).add(B).multiplyScalar(0.5);
      spring(f.wave, clamp(f.train.x * 0.5, -0.3, 0.5), 40, 4, dt);
      // it runs from the one hand to the other, whichever way they are
      B.sub(A);
      g.quaternion.setFromEuler(E.set(-0.62 + f.wave.x + 0.05 * sin(t * 1.9), -Math.atan2(B.z, B.x), Math.atan2(B.y, Math.hypot(B.x, B.z)), 'YZX'));
      g.scale.set(clamp(B.length() / 0.72, 0.55, 1.4), 1, 1);
      // one flash, and then the blow (M.flash: how bright what is written is)
      f.lit = damp(f.lit, max(M.flash ?? 0, 0.6 * smooth(0.3, 0.9, a), h.since < 0.3 ? 1 : 0), 14, dt);
      J.flash.scale.setScalar(f.lit < 0.02 ? 0.001 : 1);
      flicker(h, t, 0.7 * f.lit);
      J.halo.rotation.z = t * 0.12;
    },
  };
})();

// M.whirl: the bell goes round over its head, M.spin: how far round (as the world has it), M.ring: how far out, in metres. Otherwise it is dragged along
const imp = (() => {
  const rest = pose({ px: -0.34, py: 0.1, pz: 0.3, a: 0.4, p: 1.1, fx: 0.4, fy: 0.02, fz: 0.32, ln: 0.2, cr: 0.16, st: 0.14, hd: 0 }),
    walk = pose({ ln: 0.34, cr: 0.18, px: -0.32, pz: 0.16, py: 0.06 }, rest), up = { px: -0.3, py: 1.02, pz: 0.1, p: 1.5, a: 0, lo: 0.13, lh: 1 };
  const bell = V(), want = V(), hand = V(), mid = V(), P = V(), N = ['r1', 'r2', 'r3'];
  return {
    size: 0.92, h: 2.7, odd: 1, look, rest, walk,
    moves: {
      // round and round, wider and wider
      whirl: { wind: pose({ ...up, cr: 0.2, st: 0.2, ln: 0.02 }, rest), hit: pose({ ...up, py: 0.86, cr: 0.24, st: 0.26, ln: 0.1 }, rest), t: 0.16, hold: 0.6 },
      // over its head and down
      blow: { wind: pose({ ...up, pz: -0.12, ln: -0.2, cr: 0.1, hz: -0.1, st: 0.26 }, rest), hit: pose({ px: -0.08, py: -0.1, pz: 0.6, a: 0, p: 0.3, lo: 0.13, lh: 1, ln: 0.62, cr: 0.26, hz: 0.1, st: 0.36 }, rest), t: 0.12, hold: 0.5 },
    },
    start(h) { h.f.bell = [-0.5, 0.42, 0.1, 0, 0, 0]; h.whirl = 0; },
    last(h, t, dt, a) {
      const { j: J, f, M, root } = h, kk = root.scale.x * 0.92, b = f.bell, spin = M.whirl ? 1 : 0;
      h.whirl = damp(h.whirl, spin, 8, dt);
      hand.copy(J.gear.position).applyQuaternion(h.torso.quaternion).add(h.torso.position).applyQuaternion(h.hips.quaternion).add(h.hips.position);
      // where the bell should be, as it stands
      if (spin) { const w = (M.spin ?? t * 6) - root.rotation.y, r = (M.ring ?? 1.6) / kk; want.set(sin(w) * r, 1.05, cos(w) * r); }
      else if (M.move === 'blow' && a > 0 && h.since > 0.5) { const q = smooth(0, 0.7, a); want.set(-0.3 + 0.2 * q, 0.5 + 2.0 * q, 0.2 - 1.0 * q); }
      else if (M.move === 'blow' && h.since < 0.5) want.set(-0.02, 0.4, 1.5);
      else want.set(-0.46, 0.42, 0.34 - 1.0 * h.go);
      const pull = spin ? 30 : h.since < 0.5 ? 26 : 7;
      for (let i = 0; i < 3; i++) b[i] = damp(b[i], want.getComponent(i), pull, dt);
      bell.set(b[0], b[1], b[2]);
      const far = bell.distanceTo(hand), slack = max(0, 0.95 - far);
      for (let i = 0; i < 5; i++) {
        const u = i / 4, bone = i === 4 ? J.bell : i ? J[N[i - 1]] : null;
        if (!bone) continue;
        mid.lerpVectors(hand, bell, u);
        mid.y -= (0.45 * slack + 0.05) * sin(PI * u);
        if (mid.y < 0.03) mid.y = 0.03;
        bone.position.copy(chestward(h, P.copy(mid).sub(h.hips.position)));
        // along the cord: its own down is the way the cord goes
        A.copy(bell).sub(hand);
        if (A.lengthSq() < 1e-4) A.set(0, -1, 0);
        A.normalize();
        if (i === 4) A.lerp(B.set(0, -1, 0), spin ? 0.12 : 1 - smooth(0.9, 1.2, far)).normalize();
        QA.setFromUnitVectors(B.set(0, -1, 0), A);
        bone.quaternion.copy(plumb(h)).multiply(QA);
      }
      J.gear.quaternion.copy(plumb(h)).multiply(QG.setFromUnitVectors(B.set(0, -1, 0), A.copy(bell).sub(hand).normalize()));
      h.glow.color.setScalar(GLOW * (0.8 + 0.1 * sin(t * 2.3) + 0.6 * max(a, h.whirl)));
    },
  };
})();

export default { porter, wickrunner, waxknight, lampthief, prefect, page, imp, stall };
