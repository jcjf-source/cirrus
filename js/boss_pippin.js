// Pippin, the Last Seed, after concept-art/bosses/roster/02_painted_orchards/06_pippin_the_last_seed.jpg: a laughing egg on two roots. It is only his husk. It
// opens in three from its bowl, and the seed that sits in it wears the same face. A fight tells him what to act through M.court (js/shelfcues.js):
//   enter, hop, slam, pray, scatter, laugh, split, empty, grounded, regrow, death. His root stays on the floor: when he leaps, that is part of the cue
//   M.seed     the seed, an Object3D: getWorldPosition() is its middle. M.seedR: how large it is, from there to its skin, in his own metres
//   M.seedAt   a place in the world (Vector3), and the seed is there: from the end of `split`, through `empty` and `grounded`. It stretches, squashes and leans
//              by itself as it is moved. null, and it hops about before him. In `regrow` it goes home by itself from wherever it was, and is in at 0.42
//   M.open     how far his husk stands open now, 0 to 1
//   M.hands    ten of them, Object3Ds. 5 and 6 are the two that pray before him, and belong to different halves
import { T, clamp, lerp } from './gfx.js';
import { unpack } from './mesh.js';
import { smooth, spring } from './limbs.js';
import { Channels, HIT, Loose, Player, pitched, rest as still } from './shelfcues.js';
import { ARMS, rigOf } from './orchardrig.js';
import { Feel, Petals, V, dress, painted, reach, skeleton, turn } from './orchardbody.js';
export { painted };

const { sin, cos, max, min, abs, PI, exp, hypot } = Math;
const s0 = (x = 0) => ({ x, v: 0 });

// cr: how far he has sunk (SIT, and his bowl is on the floor); up: how high he is off it; tuck: his legs drawn up. tip, roll, tw: the whole egg. quake: how he shakes
// oR, oL, oB: his husk opened, in radians. jw: his jaw, from where it is painted: -0.3 and his mouth is shut. ht: the light in him. hs, hb: the sun turned, and how large
// ar: his arms out of the shell; au: raised; ou: spread from him; li: hanging; pr: 1, those that pray together; fl: waving about. lf: the leaves of the seed. gone: how much of his light has left
const SIT = 0.3,
  REST = { cr: 0, up: 0, tuck: 0, tip: 0, roll: 0, tw: 0, quake: 0, oR: 0, oL: 0, oB: 0, jw: 0, ht: 1, hs: 0, hb: 1, ar: 1, au: 0, ou: 0, li: 0, pr: 1, fl: 0.3, lf: 1, gone: 0 },
  P = (o, from = REST) => ({ ...from, ...o }),
  SHUT = P({ cr: SIT, ar: 0, jw: -0.3, ht: 0.25, hb: 0.05, fl: 0, lf: 0.2 }),
  EMPTY = P({ cr: SIT, oR: 0.92, oL: 0.98, oB: 0.62, jw: -0.05, ht: 1.5, ou: 0.4, au: 0.2, pr: 0, fl: 0.8, tip: -0.03 }),
  WIND = P({ tip: -0.3, cr: 0.05, au: 0.7, jw: 0.05, hs: -0.2, pr: 0.4 }),
  STRUCK = P({ tip: 0.42, cr: 0.12, ou: 0.5, jw: 0.12, hs: 0.2, pr: 0 }),
  CUES = {
    enter: { snap: 1, w: 18, keys: [[0, SHUT], [0.14, SHUT], [0.24, P({ quake: 1, ht: 0.8, roll: 0.08 }, SHUT)], [0.32, P({ quake: 0.3, ht: 1.8, roll: -0.06 }, SHUT)], [0.38, P({ ht: 1.5, ar: 1, au: 0.5, ou: 0.5, pr: 0, jw: -0.24 }, SHUT), 'land'],
      [0.48, P({ cr: SIT, hb: 1.12, ht: 1.7, jw: -0.1, au: 0.9, ou: 0.4, pr: 0 }), 'land'], [0.54, P({ cr: SIT * 0.95, au: -0.2, tip: 0.06, jw: -0.2 })], [HIT, P({ up: 0.24, tuck: 0.3, tip: -0.08, au: 1, ou: 0.5, pr: 0, jw: 0.1, fl: 1 }), 'land'], [0.68, P({ cr: 0.1, au: 0.6, pr: 0 }), 'fall'],
      [0.78, P({ tip: -0.14, jw: 0.1, au: 0.6, fl: 1, ht: 1.3 })], [0.92, P({ tip: -0.12, jw: 0.1, au: 0.5, fl: 1 })], [1, REST]], live: (v, t, u) => { if (u > 0.68) giggle(v, t, smooth(0.68, 0.76, u) * smooth(1, 0.92, u)); } },
    hop: { w: 34, keys: [[0.16, P({ cr: 0.15, tip: 0.05, au: -0.3, ou: 0.2 })], [0.36, P({ up: 0.55, tuck: 0.7, tip: -0.05, au: 0.7, ou: 0.4, pr: 0, fl: 1 }), 'land'], [HIT, P({ cr: 0.16, au: -0.2, ou: 0.4, tip: 0.06 }), 'fall'], [0.78, P({ tip: -0.02 })], [1, REST]] },
    slam: { w: 30, keys: [[0.24, P({ cr: 0.25, tip: 0.08, au: -0.5, ou: 0.3, jw: -0.25, ht: 1.4, hs: -0.25 })], [0.42, P({ up: 1.7, tuck: 1, tip: -0.12, au: 1.2, ou: 0.3, pr: 0, jw: 0.14, ht: 1.6, fl: 1 }), 'land'], [0.48, P({ up: 1.72, tuck: 1, tip: 0.05, au: 1.2, ou: 0.3, pr: 0, jw: 0.14, ht: 1.7 })],
      [HIT, P({ cr: 0.27, tip: 0.04, au: -0.4, ou: 0.8, pr: 0, jw: -0.1, ht: 2, oR: 0.05, oL: 0.06, oB: 0.05 }), 'fall'], [0.7, P({ cr: 0.22, ou: 0.6, quake: 0.4, oR: 0.03, oL: 0.03, oB: 0.03 })], [1, REST]] },
    // he prays with all he has, and flings it from him
    pray: { w: 24, keys: [[0.2, P({ tip: 0.12, cr: 0.08, jw: -0.28, pr: 1, fl: 0, li: 0.1, hs: -0.3 })], [0.48, P({ tip: 0.16, cr: 0.12, jw: -0.3, pr: 1, fl: 0, quake: 0.35, ht: 1.9, hs: -0.42, hb: 0.94 })], [HIT, P({ tip: -0.16, au: 0.9, ou: 0.7, pr: 0, jw: 0.12, ht: 2.2, hs: 0.3, hb: 1.1 }), 'fall'], [0.76, P({ tip: -0.12, au: 0.8, ou: 0.7, pr: 0, jw: 0.1, ht: 1.6, hs: 0.2, hb: 1.04 })], [1, REST]] },
    scatter: { w: 28, keys: [[0.4, P({ tip: -0.2, tw: 0.35, hs: -0.75, hb: 1.05, au: 0.4, jw: -0.1, ht: 1.3 })], [0.5, P({ tip: -0.22, tw: 0.38, hs: -0.8, hb: 1.06, au: 0.4, jw: -0.1, ht: 1.4 })], [HIT, P({ tip: 0.22, tw: -0.2, hs: 0.5, hb: 1.12, ou: 0.7, pr: 0.2, jw: 0.12, ht: 1.8 }), 'fall'], [0.76, P({ tip: 0.12, tw: -0.12, hs: 0.35, ou: 0.4, jw: 0.08 })], [1, REST]] },
    laugh: { w: 16, keys: [[0.12, P({ tip: -0.14, au: 0.5, ou: 0.4, pr: 0.5, fl: 1, jw: 0.06, ht: 1.3 })], [0.86, P({ tip: -0.12, au: 0.5, ou: 0.4, pr: 0.5, fl: 1, jw: 0.06, ht: 1.3 })], [1, REST]], live: (v, t, u) => giggle(v, t, smooth(0, 0.12, u) * smooth(1, 0.88, u)) },
    split: { w: 26, keys: [[0.14, P({ quake: 0.8, oR: 0.03, oL: 0.04, jw: -0.1, ht: 1.6, au: 0.3, fl: 1 })], [0.3, P({ cr: 0.16, quake: 1.2, oR: 0.07, oL: 0.08, oB: 0.04, jw: -0.28, ht: 2, li: 0.2, ou: 0.3 })], [0.5, P({ cr: SIT, quake: 1.7, oR: 0.1, oL: 0.12, oB: 0.06, jw: -0.3, ht: 2.8, ou: 0.5 })],
      [HIT, P({ oR: 1.06, oL: 1.12, oB: 0.75, ht: 3, au: 0.7, ou: 0.7, jw: 0.12 }, EMPTY), 'fall'], [0.74, P({ oR: 0.86, oL: 0.92, oB: 0.58, ht: 2 }, EMPTY)], [1, EMPTY]] },
    empty: { w: 12, keys: [[0.1, EMPTY], [1, EMPTY]], live: (v, t) => { v.oR += 0.04 * sin(t * 1.3); v.oL += 0.04 * sin(t * 1.5 + 2); v.jw += 0.06 * sin(t * 2.1); v.roll += 0.02 * sin(t * 0.9); } },
    // somebody has the seed
    grounded: { w: 12, keys: [[0.08, P({ oR: 1.2, oL: 1.26, oB: 0.8, li: 0.8, au: 0, ou: 0.1, fl: 0.15, ht: 0.55, jw: -0.16, lf: 0.45 }, EMPTY), 'land'], [1, P({ oR: 1.2, oL: 1.26, oB: 0.8, li: 0.8, au: 0, ou: 0.1, fl: 0.15, ht: 0.5, jw: -0.16, lf: 0.45 }, EMPTY)]], live: (v, t) => {
      const k = smooth(0.4, 0.9, sin(t * 1.6));
      v.quake += 0.5 * k;
      v.li -= 0.5 * k;
      v.oR -= 0.12 * k;
      v.oL -= 0.12 * k;
      v.jw += 0.12 * k * abs(sin(t * 9));
    } },
    regrow: { w: 26, keys: [[0.3, P({ oR: 1.0, oL: 1.05, oB: 0.66, au: 0.6, ou: 0.1, ht: 1.8, quake: 0.3 }, EMPTY)], [0.44, P({ oR: 1.06, oL: 1.1, oB: 0.7, au: 0.8, ou: 0.2, ht: 2.8, quake: 0.6 }, EMPTY)], [HIT, P({ cr: SIT, ht: 2.6, jw: -0.3, pr: 1, au: 0.2 }), 'fall'], [0.68, P({ cr: SIT * 0.9, ht: 2, jw: -0.28, quake: 0.8, hb: 0.96 })],
      [0.8, P({ up: 0.12, tip: -0.1, au: 0.9, ou: 0.5, pr: 0, jw: 0.1, ht: 1.5, fl: 1, hb: 1.08 }), 'land'], [0.88, P({ cr: 0.07, au: 0.4, jw: 0.05 }), 'fall'], [1, REST]] },
    death: { w: 18, keys: [[0.1, P({ quake: 1, tip: -0.16, au: 0.9, ou: 0.5, pr: 0, jw: 0.14, ht: 2, fl: 1, oR: 0.03, oL: 0.04 })], [0.28, P({ quake: 1.6, tip: -0.1, cr: 0.1, au: 0.9, ou: 0.5, pr: 0, jw: 0.12, ht: 3, fl: 1, oR: 0.08, oL: 0.1, oB: 0.04 })],
      // he stops laughing, and folds his hands
      [0.36, P({ cr: 0.14, jw: -0.3, ht: 1.6, pr: 1, fl: 0, oR: 0.05, oL: 0.06, oB: 0.03 })], [0.45, P({ cr: SIT, jw: -0.3, ht: 1.3, pr: 1, fl: 0, oR: 0.06, oL: 0.07, oB: 0.04, gone: 0.15 })],
      [0.58, P({ cr: SIT, oR: 1.5, oL: 1.55, oB: 1.25, jw: -0.2, ht: 1.2, pr: 0, li: 0.5, fl: 0, gone: 0.35, tip: 0 }), 'fall'], [0.64, P({ cr: SIT, oR: 1.95, oL: 2, oB: 1.5, jw: -0.1, ht: 0.8, pr: 0, li: 0.9, fl: 0, gone: 0.45, quake: 0.5 }), 'fall'], [0.7, P({ cr: SIT, oR: 1.86, oL: 1.92, oB: 1.44, jw: -0.14, ht: 0.7, pr: 0, li: 1, fl: 0, gone: 0.5 })],
      [0.86, P({ cr: SIT, oR: 1.95, oL: 2, oB: 1.5, jw: -0.14, ht: 0.4, pr: 0, li: 1, fl: 0, lf: 0.8, gone: 0.8 })], [1, P({ cr: SIT, oR: 1.95, oL: 2, oB: 1.5, jw: -0.16, ht: 0, pr: 0, li: 1, fl: 0, lf: -0.5, gone: 1 })]] },
  };
function giggle(v, t, k) {
  const q = abs(sin(t * 11));
  v.jw += k * (0.1 * q - 0.12);
  v.cr += k * 0.035 * q;
  v.tip -= k * 0.03 * q;
  v.roll += k * 0.05 * sin(t * 5.5);
  v.au += k * 0.3 * q;
}
// while any of these is played the seed is out of him
const OUT = { split: HIT - 0.02, empty: 0, grounded: 0, death: 0.6 };

export const pippin = (mesh) => ({
  model({ M }) {
    const u = dress(M.mat, 'pippin'),
      rig = rigOf('pippin'),
      J = skeleton(M, 'pippin', unpack(mesh.main)),
      feel = new Feel(M),
      ch = new Channels(REST),
      play = (M.play = new Player(M)),
      want = {}, X = {},
      halo = new Loose(J.halo),
      petals = new Petals(M.root, 60),
      f = { step: 0, amp: s0(), way: s0(), side: s0(), look: s0(), since: 2, to: 0, sway: s0() },
      // the seed: where it is, in the space of his body; h: how much at home; from: where it set out from
      seed = { p: J.seed.at.clone(), o: J.seed.at.clone(), v: V(), h: 1, from: V(), squash: s0(), lean: s0(), side: s0(), set: false, was: 0 },
      arms = Array.from({ length: ARMS }, (_, i) => {
        const e = J['e' + i], y = V(...rig.FRAMES[rig.BONES['e' + i]].y), at = rig.FRAMES[rig.BONES['e' + i]].o;
        return { e, w: J['w' + i], k: J['k' + i], on: J[rig.up['e' + i]], d: y, n: V(at[0], 0, at[2]).normalize(), o: i * 2.1 };
      }),
      LAIR = V(0, 0.24, 1.75), // where it hops when nobody says where
      U = V(), D = V(), G = V(), W = V(), Q = new T.Quaternion(), inv = new T.Matrix4();
    M.h = 1.95;
    M.seed = J.seed;
    M.seedR = 0.22;
    M.seedAt = null;
    M.open = 0;
    M.hands = arms.map((a) => {
      const o = new T.Object3D();
      o.position.set(0, 0.08, 0);
      a.w.add(o);
      return o;
    });
    const drop = M.drop;
    M.drop = () => (drop(), petals.free());

    M.update = (t, dt) => {
      feel.update(dt);
      const cue = play.read(CUES, ch.x, dt);
      if (cue) {
        play.at(want);
        cue.live?.(want, play.t, play.u);
        if (play.fresh && cue.snap) ch.set(want);
      } else Object.assign(want, REST);
      const x = Object.assign(X, ch.go(want, cue ? cue.w ?? 24 : 8, dt));
      if (!cue && (feel.wind > 0.001 || feel.hit > 0.001))
        for (const c in REST) x[c] = lerp(lerp(x[c], WIND[c], feel.wind), STRUCK[c], feel.hit);
      const k = M.root.scale.y || 1, floor = M.floor ?? 0, busy = cue ? 0.3 : 1, alive = 1 - x.gone;
      M.open = clamp((x.oR + x.oL) / 1.9, 0, 1);

      /* he waddles: a foot, and then the other, and all of him rolls over the one he stands on */
      const speed = hypot(feel.fore, feel.side), walks = smooth(0.12, 0.6, speed) * (1 - smooth(0.02, 0.2, x.up)) * (1 - smooth(0.1, 0.25, x.cr)),
        gait = spring(f.amp, walks, 60, 14, dt);
      f.step += dt * (1.5 + 0.55 * min(3, speed)) * walks;
      const a = f.step * 2 * PI, stride = min(0.3, 0.13 * speed) * gait;
      const shake = x.quake * 0.014;
      M.body.rotation.set(still(0, pitched(M.root)), 0, 0);
      M.body.position.set(shake * sin(t * 57), max(0, x.up), shake * sin(t * 49 + 1));

      /* the egg */
      if ((f.since -= dt) < 0) ((f.since = 0.8 + Math.random() * 2), (f.to = (Math.random() - 0.5) * 0.5));
      const look = spring(f.look, f.to * busy * alive, 40, 9, dt), br = sin(t * 1.9) * busy * alive;
      J.egg.position.copy(J.egg.at);
      J.egg.position.y -= x.cr - 0.012 * br - 0.035 * gait * abs(sin(a));
      J.egg.position.x += 0.05 * gait * sin(a);
      turn(J.egg, x.tip + 0.02 * br + clamp(feel.fore, -2, 3) * 0.05, x.tw + look * 0.5, x.roll - 0.11 * gait * sin(a) + 0.03 * sin(t * 1.1) * busy + shake * 2 * sin(t * 43));
      // his husk rattles before it opens
      const loose = 0.012 * min(1, x.quake);
      turn(J.R, -0.12 * x.oR, 0, max(0, x.oR) + loose * (1 + sin(t * 51)));
      turn(J.L, -0.12 * x.oL, 0, -max(0, x.oL) - loose * (1 + sin(t * 47 + 1)));
      turn(J.B, -max(0, x.oB) - loose * (1 + sin(t * 44 + 2)), 0, 0);
      turn(J.jaw, clamp(x.jw, -0.32, 0.2) - 0.03 * (1 - br) * busy, 0, 0);

      /* the sun */
      const dying = play.name === 'death';
      if (dying && !halo.on && play.past(0.57)) {
        const y = M.root.rotation.y;
        halo.drop({ v: [-1.1 * sin(y), 0.9, -1.1 * cos(y)], spin: [-1.4 * cos(y), 0.4, 1.4 * sin(y)], floor, flat: [0, 0, 1], thick: 0.05, life: 1e9, bounce: 0.3 });
      } else if (!dying && halo.on) {
        halo.back();
        J.halo.position.copy(J.halo.at);
      }
      if (halo.on) halo.update(dt);
      else {
        const lag = spring(f.sway, clamp(-feel.turn * 0.12, -0.3, 0.3), 40, 5, dt);
        turn(J.halo, 0.03 * sin(t * 0.9), 0, -x.hs + 0.05 * sin(t * 0.6) * alive + lag);
        J.halo.scale.setScalar(max(0.02, x.hb + 0.012 * sin(t * 1.9)));
      }
      if (play.name === 'scatter' && play.past(HIT)) petals.burst(J.halo.getWorldPosition(W), 44, { v: [2.6 * sin(M.root.rotation.y), 1.2, 2.6 * cos(M.root.rotation.y)], wide: 3.6, floor, k });
      if ((play.name === 'split' || play.name === 'regrow') && play.past(HIT)) petals.burst(J.egg.getWorldPosition(W), 24, { v: [0, 2.6, 0], wide: 3, floor, k });
      if (dying && play.past(0.58)) petals.burst(J.halo.getWorldPosition(W), 50, { v: [0, 1.4, 0], wide: 3, floor, k });

      /* legs */
      for (const [n, s] of [['R', -1], ['L', 1]]) {
        const th = J['th' + n], kn = J['kn' + n], ft = J['ft' + n], ph = a + (s > 0 ? PI : 0), lift = max(0, sin(ph)) * gait;
        ft.position.copy(ft.at);
        ft.position.x += s * 0.1 * smooth(0.1, SIT, x.cr) - 0.14 * s * x.tuck;
        ft.position.y += 0.13 * lift + (x.tuck > 0 ? 0.13 * x.tuck : 0);
        if (speed > 0.05) ((ft.position.x -= (feel.side / speed) * stride * cos(ph)), (ft.position.z -= (feel.fore / speed) * stride * cos(ph)));
        ft.position.z += 0.06 * smooth(0.1, SIT, x.cr);
        turn(ft, 0.35 * lift + 0.3 * x.tuck, 0, -s * 0.3 * x.tuck);
        Q.copy(J.egg.quaternion).invert();
        G.copy(ft.position).sub(J.egg.position).applyQuaternion(Q);
        reach(th, kn, G, D.set(s * 1, 0.1, 0.7));
      }

      /* arms, each with something to say */
      arms.forEach((A, i) => {
        U.set(0, 1, 0).applyQuaternion(Q.copy(A.on.quaternion).invert());
        const w = t * (2.1 + 0.5 * (i % 3)) + A.o, fl = x.fl * alive, prays = i === 5 || i === 6 ? (i === 5 ? -1 : 1) : i === 2 || i === 3 ? (i === 2 ? -0.8 : 0.8) : 0, idle = prays ? 0.25 : 1;
        D.copy(A.d).addScaledVector(U, (prays ? 0.4 : 1) * 0.9 * x.au - 1.9 * x.li + 0.26 * fl * idle * sin(w)).addScaledVector(A.n, 0.9 * x.ou + 0.2 * fl * idle * cos(w * 0.8));
        D.x += prays * (0.5 * (1 - x.pr) + 0.05 * max(0, sin(t * 3.1 + i)) * busy * x.pr) + 0.3 * fl * idle * sin(w * 1.3 + 1);
        A.e.quaternion.setFromUnitVectors(A.d, D.normalize()).multiply(A.e.rest);
        const out = clamp(x.ar * 1.6 - (i % 5) * 0.12, 0, 1);
        A.e.position.copy(A.e.at).addScaledVector(A.d, -0.16 * (1 - out));
        A.e.scale.setScalar(max(0.01, out));
        turn(A.w, (0.3 * fl * idle * sin(w * 1.7) - 0.5 * x.li), 0, 0.35 * fl * idle * sin(w * 1.1 + 2));
        turn(A.k, prays ? -0.3 * x.li : -0.35 - 0.5 * x.li + 0.35 * sin(w * 1.4) * (0.4 + fl), 0, 0);
      });

      theSeed(t, dt, x, k, floor);
      petals.update(t, dt);
      u.uHeat.value = max(0, x.ht * (1 + 0.12 * sin(t * 3.3) + 0.06 * sin(t * 13)));
      u.uGone.value = 0.8 * x.gone;
    };

    function theSeed(t, dt, x, k, floor) {
      const s = seed, b = J.seed, name = play.name, out = name in OUT && play.u >= OUT[name];
      M.root.updateWorldMatrix(true, false);
      M.body.updateWorldMatrix(false, false);
      inv.copy(M.body.matrixWorld).invert();
      // at home it goes about with the egg
      W.copy(J.seed.at).sub(J.egg.at).applyQuaternion(J.egg.quaternion).add(J.egg.position);
      const low = (floor - M.body.position.y * k - M.root.position.y) / k + 0.235;
      if (out) {
        if (s.h === 1) ((s.from.copy(W)), (s.t = 0));
        s.h = 0;
        s.t += dt;
        if (M.seedAt) G.copy(M.seedAt).applyMatrix4(inv);
        else if (name === 'death') {
          // it rolls out, rocks, and lies
          const q = smooth(0.6, 0.82, play.u);
          G.set(0.2 * q, max(low, lerp(s.from.y, low, min(1, q * 2.2) ** 2)), lerp(s.from.z, 1.15, q));
        } else {
          const q = clamp(s.t / 0.62, 0, 1);
          if (q < 1) G.set(lerp(s.from.x, LAIR.x, q), lerp(s.from.y, low, q) + 1.1 * 4 * q * (1 - q), lerp(s.from.z, LAIR.z, q));
          else if (name === 'grounded') G.set(s.p.x, low, s.p.z);
          else {
            // it cannot keep still
            const w = (s.t - 0.62) * 1.7, h = w % 1, n = Math.floor(w), px = (i) => 0.5 * sin(i * 2.4), pz = (i) => 0.35 * cos(i * 1.9);
            G.set(LAIR.x + lerp(px(n), px(n + 1), h) * min(1, w), low + 0.62 * 4 * h * (1 - h), LAIR.z + lerp(pz(n), pz(n + 1), h) * min(1, w));
          }
        }
        // from the husk to wherever the fight has it, without a jump
        if (M.seedAt && s.t < 0.18) G.lerpVectors(W, G, smooth(0, 0.18, s.t));
        s.p.copy(G);
      } else if (s.h < 1) {
        if (s.h === 0) ((s.from.copy(s.p)), (s.h = 0.001), (s.t = 0));
        s.t += dt;
        s.h = name === 'regrow' ? clamp((play.u - 0.06) / 0.36, 0.001, 1) : min(1, s.t / 0.35);
        s.p.lerpVectors(s.from, W, s.h);
        s.p.y += 1.5 * 4 * s.h * (1 - s.h);
      } else s.p.copy(W);
      b.position.copy(s.p);

      /* how it takes being moved */
      const fresh = !s.set || dt <= 0;
      if (!fresh) s.v.subVectors(s.p, s.o).divideScalar(dt);
      s.o.copy(s.p);
      s.set = true;
      const free = 1 - s.h, vy = clamp(s.v.y, -9, 9);
      if (!fresh && s.was < -1 && vy > -0.3) s.squash.v -= min(7, -s.was * 1.7); // it has met the floor
      s.was = vy;
      const sq = clamp(spring(s.squash, clamp(abs(vy) * 0.035, 0, 0.22) * free, 260, 13, dt), -0.34, 0.3), run = hypot(s.v.x, s.v.z),
        lean = spring(s.lean, clamp(s.v.z * 0.11, -0.7, 0.7) * free, 70, 9, dt), side = spring(s.side, clamp(-s.v.x * 0.11, -0.7, 0.7) * free, 70, 9, dt),
        held = name === 'grounded' ? 1 : 0, lies = name === 'death' ? smooth(0.66, 0.84, play.u) : 0;
      b.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
      b.position.y += min(0, sq) * 0.2;
      if (s.h >= 1) b.quaternion.copy(J.egg.quaternion);
      else turn(b, lean - 1.1 * lies + held * 0.16 * sin(t * 17), (0.4 * sin(t * 1.9) * (1 - lies)) * free + 0.3 * lies, side + held * 0.3 * sin(t * 13) + 0.12 * sin(t * 2.2 + 1) * free * (1 - lies) + 0.35 * lies * cos(play.u * 34) * smooth(0.94, 0.8, play.u));
      // leaves are always late
      const flap = clamp(-vy * 0.1, -0.7, 0.9) * free + 0.08 * sin(t * 3) + 0.03 * run * sin(t * 15), shut = 1 - x.lf;
      turn(J.stem, clamp(-s.v.z * 0.06, -0.4, 0.4) * free + 0.05 * sin(t * 2.3) + 0.5 * max(0, shut - 1), 0, clamp(s.v.x * 0.06, -0.4, 0.4) * free);
      turn(J.sl, 0.2 * shut, 0, flap + 0.1 - 0.75 * max(0, shut - 0.9) + 0.6 * clamp(shut, 0, 0.9) * (s.h >= 1 ? 1 : 0));
      turn(J.sr, 0.2 * shut, 0, -(flap + 0.1 - 0.75 * max(0, shut - 0.9) + 0.6 * clamp(shut, 0, 0.9) * (s.h >= 1 ? 1 : 0)));
    }
    M.update(0, 0, 0);
  },
});
