// The Orchard Widow, after concept-art/bosses/roster/02_painted_orchards/05_the_orchard_widow.jpg: a doll with six arms, who goes about on golden
// thread. A fight moves her root and tells her what to act through M.court (js/shelfcues.js): enter, hang, travel, lash, drop, grounded, rise, death.
//   M.hook     an Object3D over her crown: where the strand she hangs from should pass. Raise the root until it does
//   M.strand   the strand itself, if there is one: a Strand (js/trellis.js), or { a, b }, two places in the world. Her threads run up to it, and
//              without it to the height of M.hook
//   M.hands    her fingertips, { L1, R1, L2, R2, L3, R3 }, 1 the highest: Object3Ds, to tie anything to
//   M.lash     how far before her the thread reaches when she lashes, in her own metres; M.lashAt, a place in the world, and it goes there instead
//   M.floor    how high the floor is
import { T, clamp, lerp } from './gfx.js';
import { unpack } from './mesh.js';
import { smooth, spring } from './limbs.js';
import { Channels, HIT, Loose, Player, pitched, rest as still } from './shelfcues.js';
import { SECTORS, rigOf } from './orchardrig.js';
import { Feel, Hung, Threads, V, dress, painted, reach, skeleton, turn } from './orchardbody.js';
export { painted };

const { sin, cos, max, abs, PI } = Math;
const s0 = (x = 0) => ({ x, v: 0 });

/* ---------- how she stands. Every arm: [out from her middle, up from her heart, forward, fingers closed, wrist bent, wrist turned] ---------- */
const HAND = ['x', 'y', 'z', 'c', 'b', 'w'],
  SIDES = [['L', 1], ['R', -1]],
  arms = (o) => {
    // a1: both of the first pair; a1L: only her left
    const out = {};
    for (const [k, v] of Object.entries(o)) {
      const m = /^a(\d)([LR]?)$/.exec(k);
      if (!m) out[k] = v;
    }
    for (const [k, v] of Object.entries(o)) {
      const m = /^a(\d)([LR]?)$/.exec(k);
      if (m) for (const n of m[2] || 'LR') v.forEach((q, i) => (out[HAND[i] + m[1] + n] = q));
    }
    return out;
  };
// cr: how far she has sunk. tip, roll, up, out: the whole of her. p, tw, o: her waist pitched, turned, leaning; cp: her back. np, hp, hy, ho: neck and head.
// sq: her skirt drawn in; soft: 1, and it lies as it falls. hg: the threads she hangs by. sw: the thread between her lowest hands. wh: the thread she lashes with, and its reach.
// pl: her lowest hands on the floor, and pm the pair above. gone: how much of the light has left her. quake: how she shakes
const REST = arms({
  cr: 0, tip: 0, roll: 0, up: 0, out: 0, p: 0, tw: 0, o: 0, cp: 0, np: 0, hp: 0, hy: 0, ho: 0, sq: 0, soft: 0, hg: 0, sw: 1, wh: 0, pl: 0, pm: 0, gone: 0, quake: 0, pluck: 1,
  a1: [0.63, 0.54, 0.05, 0.48, 0.25, 0], a2: [0.78, 0.12, 0.08, 0.52, 0.3, 0], a3: [0.62, -0.4, 0.2, 0.5, 0.15, 0],
});
const P = (o, from = REST) => ({ ...from, ...arms(o) });
const CUES = (() => {
  const shut = P({ cr: 0.12, p: 0.22, cp: 0.3, np: 0.35, hp: 0.5, sq: 0.55, sw: 0, pluck: 0.2, a1: [0.13, 0.42, 0.36, 0.7, 0.5, 0], a2: [0.12, 0.16, 0.42, 0.8, 0.5, 0], a3: [0.1, -0.12, 0.4, 0.8, 0.4, 0] }),
    hang = P({ hg: 1, sq: 0.5, soft: 0.45, p: -0.06, cp: 0.06, np: 0.1, hp: 0.16, a1: [0.32, 0.8, 0.02, 0.62, -0.15, 0], a2: [0.6, 0.5, 0.06, 0.6, -0.1, 0], a3: [0.52, -0.42, 0.24, 0.4, 0.2, 0] }),
    wind = P({ sw: 0, wh: 0.1, tw: -0.5, o: -0.08, p: -0.12, cp: -0.12, hy: 0.45, hp: 0.05, a1L: [0.62, 0.5, 0.16, 0.1, 0.1, 0], a1R: [0.42, 0.74, -0.14, 0.6, -0.4, 0], a2R: [0.62, 0.42, -0.3, 0.7, -0.5, 0], a2L: [0.8, 0.2, 0.1, 0, 0.1, 0], a3R: [0.6, -0.06, -0.34, 0.7, -0.3, 0], a3L: [0.66, -0.26, 0.24, 0.1, 0.1, 0] }),
    struck = P({ sw: 0, wh: 1, tw: 0.42, p: 0.34, cp: 0.24, hp: -0.3, np: -0.1, hy: -0.2, cr: 0.1, a1R: [0.2, 0.3, 0.5, 0.75, 0.4, 0], a2R: [0.1, 0.02, 0.62, 0.8, 0.5, 0], a3R: [0.26, -0.26, 0.6, 0.8, 0.3, 0], a1L: [0.6, 0.5, -0.12, 0, -0.3, 0], a2L: [0.78, 0.2, -0.16, 0, -0.3, 0], a3L: [0.62, -0.24, -0.2, 0, -0.2, 0] }),
    // cut loose: everything flies up
    loose = P({ hg: 0, sw: 0, soft: 0.6, sq: 0.2, pluck: 0, p: -0.28, cp: -0.22, np: -0.3, hp: -0.3, a1: [0.5, 0.8, 0.12, -0.1, -0.5, 0], a2: [0.66, 0.56, 0.16, -0.15, -0.5, 0], a3: [0.62, 0.22, 0.3, -0.1, -0.5, 0] }),
    // in a heap, in the middle of her own skirt
    heap = P({ sw: 0, soft: 1, pluck: 0.1, cr: 0.98, p: 0.52, cp: 0.36, np: 0.3, hp: 0.35, o: 0.08, pl: 1, a1: [0.56, -0.1, 0.3, 0.3, 0.6, 0], a2: [0.66, -0.4, 0.34, 0.1, 0.5, 0], a3: [0.5, -0.5, 0.5, 0, -0.9, 0] });
  return {
    enter: { snap: 1, w: 15, keys: [[0, shut], [0.28, shut],
      // she opens a pair at a time, the lowest first
      [0.4, P({ a3: [0.66, -0.36, 0.24, 0, 0, 0], sq: 0.4, cp: 0.12, hp: 0.4, sw: 0 }, shut), 'land'], [0.5, P({ a3: [0.64, -0.4, 0.2, 0.2, 0.1, 0], a2: [0.8, 0.18, 0.1, 0, 0, 0], sq: 0.2, cp: 0, p: 0.06, hp: 0.3, sw: 0.4 }, shut), 'land'],
      [0.6, P({ cp: -0.1, np: -0.05, hp: -0.12, a1: [0.6, 0.62, 0.04, -0.1, -0.2, 0], a2: [0.8, 0.16, 0.06, 0, 0, 0] }), 'land'], [0.78, P({ hp: -0.06, a1: [0.62, 0.58, 0.04, 0.1, 0, 0] })], [1, REST]] },
    hang: { w: 13, keys: [[0.3, hang], [1, hang]], live: (v, t) => {
      v.roll += 0.045 * sin(t * 1.25);
      v.o -= 0.05 * sin(t * 1.25 - 0.5);
      v.tw += 0.12 * sin(t * 0.62);
      v.y3L += 0.05 * sin(t * 1.7);
      v.y3R += 0.05 * sin(t * 1.7 + 2);
    } },
    travel: { w: 18, keys: [[0.12, hang], [1, hang]], gait: 1 },
    lash: { w: 34, keys: [[0.36, wind], [0.5, P({ tw: -0.62, cp: -0.16 }, wind)], [HIT, struck, 'fall'], [0.74, P({ tw: 0.5, wh: 0.94 }, struck), 'land'], [1, P({ wh: 0 })]] },
    drop: { w: 24, keys: [[0.1, P({ quake: 1 }, loose), 'land'], [0.48, loose], [HIT, P({ cr: 1.02, p: 0.3, cp: 0.3, np: 0.3, hp: 0.5, a1: [0.62, 0.3, 0.2, 0, -0.4, 0], a2: [0.8, 0, 0.3, -0.1, -0.4, 0] }, heap), 'fall'], [0.72, P({ cr: 0.92, quake: 0.6, a1: [0.6, 0.06, 0.26, 0.1, 0.2, 0] }, heap), 'land'], [1, heap]] },
    grounded: { w: 13, keys: [[0.06, heap], [1, heap]], live: (v, t) => {
      // she tries her arms, one after another, and they will not hold her
      const k = smooth(0.15, 0.7, sin(t * 1.25 - 0.4)), q = sin(t * 26) * k;
      v.cr -= 0.16 * k;
      v.p -= 0.2 * k;
      v.np -= 0.34 * k;
      v.hp -= 0.2 * k;
      v.quake += 0.55 * k;
      v.hy += 0.24 * sin(t * 1.7);
      v.y2L += 0.24 * max(0, sin(t * 2.5)) + 0.02 * q;
      v.x1R += 0.1 * sin(t * 2.1);
      v.y1R += 0.3 * max(0, sin(t * 2.1 + 1));
      v.y1L += 0.24 * max(0, sin(t * 1.9 + 3));
      v.c1R += 0.5 * sin(t * 5.3);
      v.c2L += 0.5 * sin(t * 4.7);
    } },
    rise: { w: 18, keys: [[0.22, P({ pm: 1, cr: 1.02, p: 0.62, cp: 0.3, hp: 0.1, a2: [0.62, -0.5, 0.4, 0, -0.9, 0] }, heap)], [0.36, P({ pm: 1, cr: 0.8, p: 0.6, quake: 1, np: -0.2, hp: -0.2, a2: [0.62, -0.5, 0.4, 0, -0.9, 0] }, heap)],
      [HIT, P({ sw: 0, cr: 0.1, p: -0.16, cp: -0.16, np: -0.1, hp: -0.2, a1: [0.52, 0.74, 0.04, -0.1, -0.3, 0], a2: [0.84, 0.3, 0.02, -0.1, -0.2, 0], a3: [0.74, -0.26, 0.1, -0.1, 0, 0] })], [0.76, P({ sw: 0.6, hp: 0.04, a1: [0.6, 0.6, 0.05, 0.1, 0.1, 0] })], [1, REST]] },
    death: { w: 14, keys: [
      [0.12, P({ sw: 0, pluck: 0, quake: 1.4, p: -0.24, cp: -0.24, np: -0.3, hp: -0.4, hg: 0, a1: [0.46, 0.8, 0.1, -0.2, -0.6, 0], a2: [0.84, 0.3, 0.1, -0.2, -0.6, 0], a3: [0.76, -0.2, 0.26, -0.2, -0.5, 0] })],
      // a string at a time, whoever held them lets go
      [0.22, P({ sw: 0, pluck: 0, quake: 0.5, p: -0.1, cp: 0, np: -0.2, hp: -0.3, o: 0.16, a1L: [0.4, -0.38, 0.1, 0.3, 0.6, 0], a1R: [0.46, 0.8, 0.1, -0.2, -0.6, 0], a2: [0.84, 0.3, 0.1, -0.2, -0.6, 0], a3: [0.7, -0.24, 0.26, -0.2, -0.5, 0] }), 'fall'],
      [0.32, P({ sw: 0, pluck: 0, quake: 0.4, p: 0, cp: 0.1, np: 0.1, hp: 0.1, o: -0.12, a1: [0.4, -0.38, 0.1, 0.3, 0.6, 0], a2R: [0.46, -0.46, 0.06, 0.3, 0.6, 0], a2L: [0.84, 0.24, 0.1, -0.2, -0.6, 0], a3: [0.6, -0.4, 0.3, 0, 0, 0] }), 'fall'],
      [0.42, P({ sw: 0, pluck: 0, p: 0.1, cp: 0.2, np: 0.3, hp: 0.4, cr: 0.16, a1: [0.38, -0.4, 0.1, 0.3, 0.6, 0], a2: [0.44, -0.46, 0.06, 0.3, 0.6, 0], a3: [0.36, -0.56, 0.16, 0.2, 0.4, 0], gone: 0.2 }), 'fall'],
      [0.58, P({ sw: 0, pluck: 0, soft: 1, cr: 1, p: 0.16, cp: 0.2, np: 0.3, hp: 0.4, gone: 0.4, a1: [0.42, -0.32, 0.2, 0.3, 0.4, 0], a2: [0.5, -0.4, 0.1, 0.3, 0.4, 0], a3: [0.44, -0.5, 0.2, 0.2, 0.2, 0] }), 'fall'],
      [0.7, P({ sw: 0, pluck: 0, soft: 1, cr: 0.96, p: 0.24, cp: 0.24, np: 0.2, hp: 0.3, gone: 0.5, a1: [0.42, -0.32, 0.2, 0.3, 0.4, 0], a2: [0.5, -0.4, 0.1, 0.3, 0.4, 0], a3: [0.44, -0.5, 0.2, 0.2, 0.2, 0] })],
      [0.88, P({ sw: 0, pluck: 0, soft: 1, cr: 1.12, p: 1.05, cp: 0.42, np: 0.1, hp: 0.1, hy: 0.7, o: 0.1, gone: 0.9, a1: [0.5, 0.3, 0.26, 0.2, 0, 0], a2: [0.62, 0.02, 0.2, 0.2, 0, 0], a3: [0.5, -0.36, 0.2, 0.2, 0, 0] }), 'fall'],
      [1, P({ sw: 0, pluck: 0, soft: 1, cr: 1.13, p: 1.08, cp: 0.44, np: 0.1, hp: 0.12, hy: 0.75, o: 0.1, gone: 1, a1: [0.5, 0.3, 0.26, 0.3, 0, 0], a2: [0.62, 0.02, 0.2, 0.3, 0, 0], a3: [0.5, -0.36, 0.2, 0.3, 0, 0] })],
    ] },
    WIND: wind, STRUCK: struck,
  };
})();
const { WIND, STRUCK } = CUES;
delete CUES.WIND;
delete CUES.STRUCK;

const HOOK = 2.95, // how high over her feet the strand passes
  POLES = [V(0.5, -0.85, -0.25), V(0.1, -1, -0.35), V(0.35, -0.75, -0.6)];

export const widow = (mesh) => ({
  model({ M, lit }) {
    const u = dress(M.mat, 'widow'),
      rig = rigOf('widow'),
      J = skeleton(M, 'widow', unpack(mesh.main)),
      px = (x, y, z) => V(...rig.at([x, y, z])),
      feel = new Feel(M),
      ch = new Channels(REST),
      play = (M.play = new Player(M)),
      want = {},
      X = {},
      crown = new Loose(J.sun),
      f = { go: 0, amp: s0(), whip: 0, look: s0(), swing: s0(), nod: s0(), since: 9, cut: 9, hung: 0 },
      // her skirt hangs from her hips in eight, and her veil from her head
      hem = Array.from({ length: SECTORS }, (_, i) => { const a = (i / SECTORS) * 2 * PI; return new Hung(J, ['ga' + i, 'gb' + i, 'gc' + i], px(668 * sin(a), 2392, -89 + 595 * cos(a))); }),
      veil = new Hung(J, ['va', 'vb', 'vc', 'vd'], px(0, 2300, -720), J.chest),
      // nothing comes through her back
      back = (p) => {
        G.copy(p).applyMatrix4(chestInv);
        // as long as she stands, behind her skirt as well
        const z = -0.17 - 0.3 * upright * clamp(-G.y - 0.2, 0, 1.2);
        if (G.z > z && (upright > 0.5 || (abs(G.y) < 0.5 && abs(G.x) < 0.45))) p.copy(G.setZ(z).applyMatrix4(J.chest.matrixWorld));
      },
      // where the i-th joint of a breadth of her skirt lies once she sits on the floor, in the space of her hips; low: how high the floor is there
      laid = (c, n, i, low) => {
        const o = c.r[0], l = Math.hypot(o.x, o.z) || 1;
        let y = o.y, w = l;
        for (let j = 0; j < i; j++) {
          const d = clamp(y - low, 0, c.l[j] * [0.8, 0.5, 0.3][j]);
          y -= d;
          w += Math.sqrt(c.l[j] ** 2 - d * d) * [0.94, 0.9, 0.97][(j + n) % 3];
        }
        return L.set((o.x / l) * w, y, (o.z / l) * w);
      },
      L = V(), R = V(), Q = V(), H = V(), G = V(), N = V(), W = V(), tip = {},
      inv = new T.Matrix4(), chestInv = new T.Matrix4();
    let upright = 1;
    M.h = 2.7;
    M.lash = 3.4;
    M.hook = new T.Object3D();
    M.hook.position.set(0, HOOK, -0.03);
    M.root.add(M.hook);
    M.hands = {};
    for (const [n] of SIDES)
      for (const i of [1, 2, 3]) {
        const o = (M.hands[n + i] = new T.Object3D());
        o.position.set(0, 0.06, -0.035); // where her first finger and her thumb would meet
        J[`j${i}${n}`].add(o);
        tip[n + i] = V();
      }
    // 0, 1: between her lowest hands. 2 to 5: what she hangs by. 6 to 11: ends that hang from every hand. 12, 13: what she lashes with
    const threads = new Threads(14, 16, 0.0055),
      gold = lit(threads.geo, M.root);
    gold.frustumCulled = false;
    const trail = Object.fromEntries(Object.keys(tip).map((k) => [k, { x: s0(), z: s0(), y: s0() }]));

    M.update = (t, dt) => {
      feel.update(dt);
      const cue = play.read(CUES, ch.x, dt);
      if (cue) {
        play.at(want);
        cue.live?.(want, play.t, play.u);
        if (play.fresh && cue.snap) ch.set(want);
      } else Object.assign(want, REST);
      const x = Object.assign(X, ch.go(want, cue ? cue.w ?? 24 : 8, dt));
      // nobody told her how: she lashes out the same way
      if (!cue && (feel.wind > 0.001 || feel.hit > 0.001))
        for (const c in REST) x[c] = lerp(lerp(x[c], WIND[c], feel.wind), STRUCK[c], feel.hit);
      const k = M.root.scale.y || 1, floor = M.floor ?? 0, shake = x.quake * 0.012,
        busy = cue && cue !== CUES.hang ? 0.25 : 1,
        speed = Math.hypot(feel.fore, feel.side),
        dirX = speed > 0.15 ? feel.side / speed : 0, dirZ = speed > 0.15 ? feel.fore / speed : 1;

      /* along the strand, hand over hand: each lets go when it is furthest behind, and reaches past the others */
      if (cue?.gait) f.go += dt * (speed > 0.15 ? speed / 0.75 : 0.9);
      const gait = spring(f.amp, cue?.gait ? smooth(0, 0.15, play.u) * smooth(1.001, 0.94, play.u) : 0, 90, 18, dt),
        step = (o) => {
          const q = (((f.go + o) % 1) + 1) % 1, back = q < 0.7;
          return back ? { z: 1 - (q / 0.7) * 2, y: 0, open: 0 } : { z: -cos(((q - 0.7) / 0.3) * PI), y: sin(((q - 0.7) / 0.3) * PI), open: sin(((q - 0.7) / 0.3) * PI) };
        };

      // the whole of her swings under the strand a little behind the rest
      spring(f.swing, clamp(feel.fore * 0.1, -0.3, 0.3) * x.hg, 30, 5, dt);
      spring(f.nod, clamp(feel.side * 0.1, -0.3, 0.3) * x.hg, 30, 5, dt);
      M.body.rotation.set(still(x.tip, pitched(M.root)) + f.swing.x, 0, x.roll - f.nod.x);
      M.body.position.set(shake * sin(t * 61), x.up + 0.03 * gait * sin(f.go * 4 * PI), x.out);
      if (x.hg > 0.01) {
        // round the hook, not round her feet
        R.set(0, HOOK, 0).applyEuler(M.body.rotation);
        M.body.position.x -= R.x;
        M.body.position.y += HOOK - R.y;
        M.body.position.z -= R.z;
      }
      const br = sin(t * 1.15) * busy;
      J.hips.position.copy(J.hips.at);
      J.hips.position.y -= x.cr - 0.008 * br;
      J.hips.position.z -= 0.22 * smooth(0.2, 0.9, x.cr) * (1 - x.gone);
      turn(J.hips, 0.12 * x.p + 0.03 * clamp(feel.fore, -2, 4) * (1 - x.hg), 0.2 * x.tw + 0.05 * gait * dirX, 0.4 * x.o);
      turn(J.torso, 0.5 * x.p, 0.35 * x.tw, 0.4 * x.o + 0.012 * sin(t * 0.7) * busy);
      turn(J.chest, 0.38 * x.p + x.cp + 0.014 * br, 0.45 * x.tw, 0.2 * x.o + shake * sin(t * 53));
      // a doll's head: it stays, and then it has moved
      if ((f.since -= dt) < 0) ((f.since = 1 + Math.random() * 2.6), (f.to = (Math.random() - 0.5) * 0.55), (f.lean = (Math.random() - 0.5) * 0.3));
      const look = spring(f.look, (f.to ?? 0) * busy * x.pluck, 200, 22, dt);
      turn(J.neck, x.np + 0.03 * br, look * 0.4 + x.hy * 0.4 - x.tw * 0.35, x.ho * 0.4);
      turn(J.head, x.hp - 0.02 * br, look * 0.6 + x.hy * 0.6 - x.tw * 0.25, x.ho * 0.6 + (f.lean ?? 0) * busy * 0.5 * x.pluck + 4 * shake * sin(t * 47));

      /* six arms */
      J.chest.updateWorldMatrix(true, false);
      chestInv.copy(J.chest.matrixWorld).invert();
      upright = clamp(J.chest.matrixWorld.elements[5] / k, 0, 1);
      for (const [n, s] of SIDES)
        for (let i = 1; i <= 3; i++) {
          const id = i + n, o = i * 1.9 + (s > 0 ? 0 : 0.9), a = J['u' + id], b = J['f' + id], h = J['h' + id];
          let c = x['c' + id], wr = x['b' + id];
          R.set(x['x' + id] * s, x['y' + id], x['z' + id]);
          // she is always at some thread or other
          const pl = x.pluck * busy, w = t * 1.35 + o;
          R.x += s * 0.022 * sin(w * 0.8) * pl;
          R.y += 0.03 * sin(w) * pl;
          R.z += 0.03 * cos(w * 0.7) * pl;
          c += 0.2 * sin(t * 2.6 + o * 2) * pl;
          wr += 0.14 * sin(w * 1.3 + 1) * pl;
          if (gait > 0.01 && i < 3) {
            const g = step(i * 0.5 + (s > 0 ? 0 : 0.25)), l = 0.34 * gait * g.z;
            R.x = lerp(R.x, (i === 1 ? 0.26 : 0.42) * s, 0.6 * gait) + dirX * l;
            R.z += dirZ * l;
            R.y += (0.02 + 0.07 * g.y - 0.06 * abs(g.z)) * gait;
            c -= 0.8 * g.open * gait;
            wr -= 0.4 * g.open * gait;
          }
          const down = i === 3 ? x.pl : i === 2 ? x.pm : 0;
          if (down > 0.01) {
            // flat on the floor, whatever the rest of her does
            G.set((i === 3 ? 0.56 : 0.74) * s, 0, i === 3 ? 0.62 : 0.3).applyMatrix4(M.root.matrixWorld);
            G.y = floor + 0.13 * k;
            R.lerp(G.applyMatrix4(chestInv), down);
          }
          reach(a, b, R, Q.copy(POLES[i - 1]).setX(POLES[i - 1].x * s + (down > 0.5 ? s * 0.8 : 0)));
          turn(h, -wr - 0.5 * down, s * x['w' + id], 0);
          turn(J['k' + id], -0.62 * c, 0, 0);
          turn(J['j' + id], -0.95 * max(-0.3, c), 0, 0);
          turn(J['t' + id], -0.35 * c, 0, s * 0.5 * c);
          if (i === 3) turn(J['cu' + n], 0, 0, 0);
        }

      /* what hangs */
      const loose = x.soft, sq = x.sq, tight = 1 - 0.96 * loose;
      // sunk to the floor, it lies all round her, out from where it is sewn on
      const pool = smooth(0.35, 0.85, x.cr) * smooth(0.2, 0.7, loose), bed = 0.06 * pool + 0.02;
      R.setFromMatrixPosition(J.hips.matrixWorld);
      hem.forEach((c, n) => c.step(dt, k, floor + bed * k, (i) => lerp([0, 34, 16, 9][i] * tight, 5, pool), (i, v) => {
        const m = 1 - sq * [0, 0.3, 0.52, 0.62][i];
        v.x *= m;
        v.z *= m;
        v.y -= sq * [0, 0.02, 0.05, 0.08][i];
        if (pool > 0 && i) v.lerp(laid(c, n, i, (floor - R.y) / k + bed), pool);
      }));
      veil.step(dt, k, floor + 0.1 * k, (i) => [0, 14, 9, 5, 2.5][i] * (1 - smooth(0, 0.8, loose)) * smooth(0.35, 0.75, upright), null, back);
      for (const [n, s] of SIDES) turn(J['ch' + n], clamp(-feel.fore * 0.08, -0.4, 0.4) + 0.05 * sin(t * 1.9 + s), 0, clamp(feel.side * 0.08, -0.4, 0.4) + 0.05 * sin(t * 1.5) - (x.o + x.roll) * 0.7);
      // her crown goes with a clang, after her knees
      const dying = play.name === 'death';
      if (dying && !crown.on && play.past(0.74)) {
        const a = M.root.rotation.y, v = (r, y, z) => [r * cos(a) + z * sin(a), y, z * cos(a) - r * sin(a)];
        crown.drop({ v: v(-1.5, 1, 0.5), spin: v(1.6, 0.6, 1.8), floor, flat: [0, 0, 1], thick: 0.05, life: 1e9, bounce: 0.36 });
      } else if (!dying && crown.on) {
        crown.back();
        J.sun.position.copy(J.sun.at);
        J.sun.quaternion.copy(J.sun.rest);
      }
      crown.update(dt);

      u.uGone.value = 0.75 * x.gone;
      strings(t, dt, x, k, floor);
    };

    // her threads, in the space of the root
    function strings(t, dt, x, k, floor) {
      M.root.updateWorldMatrix(true, false);
      inv.copy(M.root.matrixWorld).invert();
      for (const id in tip) {
        M.hands[id].updateWorldMatrix(true, false);
        tip[id].setFromMatrixPosition(M.hands[id].matrixWorld).applyMatrix4(inv);
      }
      const low = (floor - M.root.position.y) / k + 0.012,
        alive = 1 - smooth(0.2, 0.7, x.gone);
      // between her lowest hands, as it is painted
      for (const j of [0, 1]) {
        const sag = 0.3 + 0.13 * j + 0.03 * sin(t * 1.6 + j), whole = x.sw > 0.97, end = whole ? 1 : 0.5 * x.sw, l = 1 - x.sw;
        // cut, and each hand has half of it, and winds it in
        threads.set(j, x.sw > 0.03 ? (q, v) => {
          const e = whole ? q : j ? 1 - q * end : q * end;
          v.lerpVectors(tip.L3, tip.R3, e);
          v.y = max(low, v.y - sag * 4 * e * (1 - e) - (whole ? 0 : 0.5 * l * x.sw * q * 2));
          v.z += (0.62 + 0.03 * j) * sin(e * PI) ** 0.7; // before her skirt, not through it
        } : null, 0.0075 - 0.003 * j);
      }
      // what she hangs by. When it is cut the ends fall
      const S = M.strand;
      if (S) (H.copy(S.a).applyMatrix4(inv), N.copy(S.b).applyMatrix4(inv).sub(H));
      ['L1', 'R1', 'L2', 'R2'].forEach((id, j) => {
        const p = tip[id];
        if (x.hg < 0.02) return threads.set(2 + j, null);
        if (S) {
          const along = clamp(((p.x - H.x) * N.x + (p.z - H.z) * N.z) / (N.x * N.x + N.z * N.z || 1), 0, 1);
          if (S.at) S.at(along, W).applyMatrix4(inv);
          else W.copy(H).addScaledVector(N, along);
        }
        else W.set(p.x * 0.6, HOOK, p.z * 0.3 - 0.03);
        const slack = 1 - smooth(0.5, 0.95, x.hg);
        G.copy(W);
        threads.set(2 + j, (q, v) => {
          v.lerpVectors(p, G, q * smooth(0, 0.6, x.hg));
          v.x += slack * 0.14 * sin(q * 9 + j * 2);
          v.z += slack * 0.14 * cos(q * 7 + j);
        }, 0.0065);
      });
      // loose ends
      Object.keys(tip).forEach((id, j) => {
        const p = tip[id], e = trail[id], long = [0.34, 0.5, 0.42, 0.3, 0.46, 0.26][j] * alive;
        if (long < 0.02) return threads.set(6 + j, null);
        if (play.fresh || dt === 0) ((e.x.x = p.x), (e.y.x = p.y - long), (e.z.x = p.z));
        spring(e.x, p.x + 0.05 * sin(t * 1.4 + j * 2), 60, 6, dt);
        spring(e.y, p.y - long, 90, 9, dt);
        spring(e.z, p.z + 0.05 * cos(t * 1.2 + j), 60, 6, dt);
        threads.set(6 + j, (q, v) => {
          v.set(lerp(p.x, e.x.x, q * q), max(low, lerp(p.y, e.y.x, q)), lerp(p.z, e.z.x, q * q));
          v.x += 0.02 * sin(q * 8 + t * 2 + j) * q;
        }, 0.004);
      });
      // the lash: it runs out from her hand, cracks, and is drawn in along the floor
      if (x.wh > 0.06) {
        const from = tip.R2, reachTo = x.wh ** 1.4;
        if (M.lashAt) W.copy(M.lashAt).applyMatrix4(inv);
        else W.set(0, low + 0.05, M.lash);
        const after = play.name === 'lash' ? smooth(HIT, HIT + 0.1, play.u) : 1 - feel.hit;
        for (const j of [0, 1])
          threads.set(12 + j, (q, v) => {
            v.lerpVectors(from, W, q * reachTo);
            const arc = (1 - after) * (0.9 + 0.5 * j);
            v.y += arc * sin(q * PI) * 0.9 - after * 0.5 * sin(q * PI) * v.y * 0.6;
            v.x += (0.5 * (1 - after) + 0.1) * sin(q * 7 + t * 16 + j * 0.8) * q * (1 - q * 0.6) * (1 - 0.4 * j);
            v.y = max(low, v.y);
          }, (0.013 - 0.006 * j) * (play.name === 'lash' && play.u < 0.5 ? 0.7 : smooth(0.04, 0.3, x.wh)));
      } else (threads.set(12, null), threads.set(13, null));
      threads.done();
    }
    M.update(0, 0, 0);
  },
});
