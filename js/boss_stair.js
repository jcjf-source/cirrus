// The four who wait on the Choir Stair, after the paintings in concept-art/bosses/roster/04_choir_stair. Sculpted by tools/precentor.mjs, clapper.mjs,
// soloist.mjs and rest.mjs; how they stand and strike is here. Their bones are in js/nightrigs.js.
import { clamp } from './gfx.js';
import { spring } from './limbs.js';
import { Links, V, figure, painted, poses, s0, spot, turn } from './nightbody.js';
export { painted };

const { sin, cos, max, min, abs } = Math;

/* ---------- the Bell Without a Tongue: it tolls by swinging what was torn out of it ---------- */
export const clapper = (() => {
  // hx, hy, hz: where its tongue is, from where that hangs; hk: how hard it is thrown. sx, sz: it tolls
  const [REST, P] = poses([], { hx0: 0, hy0: 0, hz0: 0, hk: 0, sx: 0, sz: 0, spin: 0 });
  return figure('clapper', {
    h: 2.6, arms: [], REST, hover: 0.1, lean: 1.3,
    moves: {
      // the tongue goes round, and out
      blow: [
        [P({ sz: 0.35, tw: -0.5, up: 0.12, hx0: -1.1, hy0: 0.25, hz0: -0.5, hk: 1, ht: 1.6 }), P({ sz: -0.4, tw: 0.5, up: 0.1, hx0: 0.6, hy0: 0.3, hz0: 1.5, hk: 1, ht: 2.6, spin: 1 })],
        [P({ sx: 0.4, up: 0.15, hx0: 0.5, hy0: 0.5, hz0: -1.2, hk: 1, ht: 1.6 }), P({ sx: -0.45, up: 0.05, hx0: -0.2, hy0: 0.05, hz0: 1.7, hk: 1, ht: 2.6, spin: 1 })],
      ],
      // the bell itself: up, and down on the floor
      slam: [[P({ sx: -0.5, up: 0.75, hx0: 0, hy0: 0.1, hz0: 0.3, ht: 1.8 }), P({ sx: 0.16, sz: 0.2, up: -0.3, hx0: 0.5, hy0: 0.45, hz0: 0.95, hk: 1, ht: 3 })]],
      charge: [[P({ sx: 0.4, out: -0.3, up: 0.1, hx0: 0, hy0: 0.1, hz0: -0.6, ht: 1.6 }), P({ sx: 0.75, out: 0.2, up: 0.12, hx0: 0.1, hy0: 0.5, hz0: -0.7, ht: 2.4 })]],
    },
    live: (X) => {
      const { M, J, u, px, feel } = X, chain = new Links(X, 'clapper', 'iron', 13, 0.05), top = px(-20, 860, 20).applyMatrix4(J.chest.inv), eye = px(60, 1392, 90).applyMatrix4(J.tg.inv), at = J.tg.at.clone(),
        p = [s0(at.x), s0(at.y), s0(at.z)], a = V(), b = V(), loose = new Links(X, 'clapper', 'gold', 24, 0.042), ends = [px(-500, 960, 330), px(-250, 1240, -60)].map((v) => v.applyMatrix4(J.chest.inv)), toll = [s0(), s0()], R = V();
      return (t, dt, x) => {
        // always tolling a little
        const sx = 0.09 * sin(t * 1.25) * X.acts.breath, sz = 0.07 * sin(t * 0.9 + 1) * X.acts.breath;
        const ax = spring(toll[0], x.sx + sx + feel.fore * 0.03, 60, 7, dt), az = spring(toll[1], x.sz + sz - feel.side * 0.03, 60, 7, dt);
        turn(J.chest, ax, 0.4 * x.tw, az);
        turn(J.head, 0, 0, 0);
        // the tongue hangs under it and is late for everything
        const k = 30 + 130 * x.hk, c = 5 + 15 * x.hk, idle = 1 - x.hk;
        R.set(at.x + x.hx0 + idle * (0.12 * sin(t * 1.25 + 2) - 0.12 * feel.side), at.y + x.hy0 + idle * 0.03 * sin(t * 2.5), at.z + x.hz0 + idle * (0.12 * sin(t * 1.25 - 1.2) - 0.14 * feel.fore));
        ['x', 'y', 'z'].forEach((n, i) => (J.tg.position[n] = spring(p[i], R[n], k, c, dt)));
        J.tg.position.y = max(J.tg.position.y, 0.3 + 0.1);
        turn(J.tg, clamp((J.tg.position.z - at.z) * -0.7, -1.3, 1.3), 0.35 * sin(t * 0.7) + 1.2 * x.tw, clamp((J.tg.position.x - at.x) * 0.7, -1.3, 1.3));
        spot(M, J.chest, a, top);
        spot(M, J.tg, b, eye);
        chain.set(a, b, 0.06, 0);
        spot(M, J.chest, a, ends[0]);
        spot(M, J.chest, b, ends[1]);
        loose.set(a, b, 0.05);
        u.uHeat.value = x.ht * (0.9 + 0.12 * sin(t * 2.6));
      };
    },
  });
})();

/* ---------- the Precentor: two hands beat time, two ask for more, and she never looks at the singers ---------- */
export const precentor = (() => {
  // sw: how far round what is sung has gone; sl: how high
  const [REST, P] = poses(['1L', '1R', '2L', '2R'], { sw: 0, sl: 0 });
  return figure('precentor', {
    h: 2.75, arms: ['1L', '1R', '2L', '2R'], REST, hover: 0.09,
    skirt: { end: [-8, 372, 1580, -310, 290], stiff: [0, 26, 12, 7] },
    moves: {
      blow: [
        // the downbeat
        [P({ up: 0.1, p: -0.12, cp: -0.1, hp: -0.12, ht: 1.6, sl: 0.25, a1: [-0.1, 0.42, 0.05, 0, -0.4, 0], a2: [0.1, 0.25, 0, 0, -0.3, 0] }), P({ up: -0.04, p: 0.25, cp: 0.12, hp: 0.05, ht: 2.6, sl: -0.2, a1: [-0.12, -0.4, 0.45, 0, 0.6, 0], a2: [0.15, -0.2, 0.2, -0.3, 0.3, 0] })],
        // the bar's end: both cut across
        [P({ tw: -0.5, hy: 0.3, ht: 1.5, sw: -0.5, a1L: [-0.5, 0.1, 0.2, 0, -0.2, 0], a1R: [0.1, 0.3, -0.3, 0, -0.3, 0], a2: [0.05, 0.1, -0.1, 0, 0, 0] }), P({ tw: 0.55, p: 0.12, hy: -0.25, ht: 2.4, sw: 0.9, a1L: [0.15, -0.05, -0.1, 0, 0.3, 0], a1R: [-0.6, -0.05, 0.4, 0, 0.3, 0], a2: [-0.1, 0, 0.25, 0.4, 0, 0] })],
      ],
      slam: [[P({ up: 0.3, p: -0.2, cp: -0.14, hp: -0.25, ht: 2, sl: 0.5, sw: 0.4, a1: [-0.15, 0.5, 0, 0, -0.5, 0], a2: [0.1, 0.5, 0, -0.3, -0.4, 0] }), P({ up: -0.08, p: 0.4, cp: 0.16, hp: -0.1, ht: 3, sl: -0.4, sw: -0.4, a1: [-0.1, -0.5, 0.5, 0, 0.6, 0], a2: [0.1, -0.4, 0.4, -0.3, 0.4, 0] })]],
      charge: [[P({ p: -0.1, tw: -0.3, ht: 1.6, a1: [0, 0.2, -0.3, 0, 0, 0], a2: [0, 0, -0.2, 0, 0, 0] }), P({ p: 0.45, cp: 0.1, hp: -0.4, ht: 2.2, a1: [-0.1, 0, -0.4, 0, 0, 0], a2: [0, 0.1, 0.5, -0.3, 0, 0] })]],
    },
    live: ({ J, u, acts }) => {
      const w = s0(), l = s0();
      return (t, dt, x) => {
        // four in a bar, small, while she waits
        const b = t * 1.6, calm = acts.breath;
        turn(J.h1R, -0.22 * abs(sin(b)) * calm - x.b1R, 0, 0.12 * sin(b * 0.5) * calm);
        turn(J.h1L, -0.22 * abs(sin(b)) * calm - x.b1L, 0, -0.12 * sin(b * 0.5) * calm);
        const s = spring(w, x.sw, 50, 9, dt), y = spring(l, x.sl, 50, 9, dt);
        for (const [n, k] of [['sa', 1], ['sb', -1]]) {
          turn(J[n], 0.05 * sin(t * 0.6 + k), k * 0.16 * sin(t * 0.37) + s, 0.05 * sin(t * 0.5 + k));
          J[n].position.y = J[n].at.y + 0.06 * sin(t * 1.1 + k) + y;
        }
        u.uHeat.value = x.ht * (0.9 + 0.12 * abs(sin(b)));
      };
    },
  });
})();

/* ---------- the Glass Soloist: when she breathes in, her wings open ---------- */
export const soloist = (() => {
  // wo: her wings, drawn back (1) or thrown forward (-1). wu: raised. sh: how far the splinters have flown
  const [REST, P] = poses(['1L', '1R'], { wo: 0, wu: 0, sh: 0 });
  return figure('soloist', {
    h: 2.72, arms: ['1L', '1R'], REST, hover: 0.12,
    skirt: { end: [26, 410, 1500, -335, 256], stiff: [0, 28, 13, 8] },
    moves: {
      blow: [
        [P({ up: 0.14, p: -0.2, cp: -0.16, hp: -0.25, wo: 0.9, wu: 0.3, ht: 2, sh: -0.25, a1: [0.1, 0.35, -0.15, -0.2, -0.3, 0] }), P({ p: 0.26, cp: 0.14, hp: 0, wo: -0.95, wu: -0.15, ht: 3.2, sh: 0.5, a1: [-0.05, 0.3, 0.45, -0.3, 0.3, 0] })],
        [P({ tw: -0.6, hy: 0.35, wo: 0.5, wu: 0.2, ht: 1.8, sh: -0.15, a1R: [0.2, 0.45, -0.3, 0, -0.3, 0], a1L: [-0.1, 0.2, 0.15, 0, 0, 0] }), P({ tw: 0.65, p: 0.12, hy: -0.3, wo: -0.6, ht: 2.8, sh: 0.4, a1R: [-0.35, 0.3, 0.5, -0.2, 0.2, 0], a1L: [0.1, 0.1, -0.2, 0, 0, 0] })],
      ],
      slam: [[P({ up: 0.45, p: -0.25, cp: -0.18, hp: -0.4, wo: 0.7, wu: 0.75, ht: 2.4, sh: -0.3, a1: [0.05, 0.75, -0.05, -0.2, -0.4, 0] }), P({ up: -0.06, p: 0.3, cp: 0.1, hp: 0.1, wo: -0.4, wu: -0.5, ht: 3.6, sh: 0.8, a1: [0.15, -0.05, 0.3, -0.3, 0.3, 0] })]],
      charge: [[P({ up: 0.1, p: -0.15, wo: -0.3, wu: 0.5, ht: 1.8, a1: [0, 0.2, 0.1, 0, 0, 0] }), P({ p: 0.6, cp: 0.1, hp: -0.55, wo: 1.1, wu: 0.1, ht: 2.6, a1: [0.05, 0.1, -0.35, 0, 0, 0] })]],
    },
    live: ({ J, u, feel, acts }) => {
      const o = s0(), v = s0(), h = s0(), l = s0();
      return (t, dt, x) => {
        const calm = acts.breath, go = clamp(feel.fore * 0.12, -0.3, 0.4), a = spring(o, x.wo + go, 70, 9, dt), b = spring(v, x.wu, 70, 9, dt), f = 0.09 * sin(t * 1.5), fly = spring(h, x.sh, 30, 7, dt), leg = spring(l, clamp(feel.fore * 0.1, -0.2, 0.35), 30, 7, dt);
        for (const [n, s] of [['L', 1], ['R', -1]]) {
          turn(J['wa' + n], 0, s * (0.5 * a + 0.05 * sin(t * 0.8)), s * (0.42 * b + f * (0.5 + 0.5 * calm)));
          turn(J['wb' + n], 0, s * 0.45 * a, s * (0.3 * b + 0.09 * sin(t * 1.5 - 0.8)));
          turn(J['va' + n], 0, s * (0.4 * a + 0.05 * sin(t * 0.8 + 1)), s * (0.3 * b + 0.07 * sin(t * 1.5 - 0.5)));
          turn(J['vb' + n], 0, s * 0.35 * a, s * (0.2 * b + 0.07 * sin(t * 1.5 - 1.4)));
        }
        turn(J.halo, 0, 0, 0.05 * sin(t * 0.6));
        turn(J.l0, 0.05 * sin(t * 0.9) + leg, 0, 0);
        turn(J.l1, 0.06 + 0.05 * sin(t * 0.9 - 0.6) + leg, 0, 0);
        turn(J.r0, 0.05 * sin(t * 0.8 + 2) + leg * 0.8, 0, 0);
        turn(J.r1, 0.08 + 0.05 * sin(t * 0.8 + 1.4) + leg * 1.2, 0, 0);
        for (let i = 0; i < 4; i++) {
          const q = J['q' + i], k = 1 + fly * (0.8 + 0.2 * i) + 0.04 * sin(t * 0.7 + i);
          turn(q, 0.05 * sin(t * 0.5 + i), (i % 2 ? -1 : 1) * t * (0.12 + 0.03 * i), 0.05 * cos(t * 0.4 + i));
          q.scale.setScalar(max(0.3, k));
          q.position.y = q.at.y + 0.05 * sin(t * 0.9 + i * 1.6);
        }
        u.uHeat.value = x.ht * (0.9 + 0.12 * sin(t * 1.5) + 0.03 * sin(t * 17));
      };
    },
  });
})();

/* ---------- the Rest: it has nothing to strike with but the time ---------- */
export const rest = (() => {
  // gy: how fast its clocks run, no: how far their hands have left it
  const [REST, P] = poses([], { gy: 0, no: 0 });
  return figure('rest', {
    h: 2.66, arms: [], REST, hover: 0.14, lean: 1.2,
    moves: {
      // it swings round like a door, one way and then the other
      blow: [
        [P({ tw: -1.3, o: -0.16, up: 0.12, gy: -3, no: -0.12, ht: 1.6 }), P({ tw: 1.7, o: 0.2, p: 0.1, out: 0.25, gy: 14, no: 0.4, ht: 2.4 })],
        [P({ tw: 1.2, o: 0.2, up: 0.12, gy: -3, no: -0.12, ht: 1.6 }), P({ tw: -1.7, o: -0.2, p: 0.1, out: 0.25, gy: 14, no: 0.4, ht: 2.4 })],
      ],
      // up, a silence, and its point goes into the floor
      slam: [[P({ up: 0.7, roll: 0.24, p: -0.1, gy: -1, no: -0.2, ht: 1.4 }), P({ up: -0.24, roll: -0.12, tip: 0.2, p: 0.25, out: 0.2, gy: 18, no: 0.6, ht: 3 })]],
      charge: [[P({ tip: -0.3, out: -0.2, gy: -4, ht: 1.6 }), P({ tip: 0.6, up: 0.15, tw: 0.4, gy: 12, no: 0.2, ht: 2.2 })]],
    },
    live: ({ J, u, acts }) => {
      const n = s0(), turnZ = (b, a) => turn(b, 0, 0, a), out = ['n0', 'n1', 'n2', 'n3'].map((k) => V(J[k].at.x, J[k].at.y * 0.3, 0.05).normalize());
      let go = 0;
      return (t, dt, x) => {
        go += dt * (0.25 + x.gy);
        const far = spring(n, x.no, 60, 8, dt), tick = Math.floor(t * 1.2) + min(1, ((t * 1.2) % 1) * 7);
        // it writhes, a very little
        J.torso.rotation.z += 0.05 * sin(t * 0.8) * acts.breath;
        J.chest.rotation.z -= 0.09 * sin(t * 0.8 - 0.7) * acts.breath;
        J.chest.rotation.y += 0.12 * sin(t * 0.5) * acts.breath;
        for (let i = 0; i < 4; i++) {
          const b = J['n' + i], k = far + 0.02 * sin(t * 1.3 + i);
          turnZ(b, (i % 2 ? 1 : -1) * (go * (0.5 + 0.2 * i) + 0.105 * tick));
          b.position.copy(b.at).addScaledVector(out[i], k);
        }
        turnZ(J.g0, go);
        turnZ(J.g1, -go * 0.8);
        turnZ(J.g2, go * 1.1);
        for (const [i, s] of [[0, 1], [1, -1]]) {
          turn(J['q' + i], 0.06 * sin(t * 0.4), s * (t * 0.16 + 0.3 * go), 0);
          J['q' + i].position.y = J['q' + i].at.y + 0.1 * sin(t * 0.5 + 2 * i);
        }
        u.uHeat.value = x.ht;
      };
    },
  });
})();
