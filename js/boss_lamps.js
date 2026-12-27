// The four who wait in the Thousand Lamps, after the paintings in concept-art/bosses/roster/03_thousand_lamps. Sculpted by tools/wick.mjs, bailiff.mjs,
// snuffer.mjs and uncounted.mjs; how they stand and strike is here. Their bones are in js/nightrigs.js.
import { T } from './gfx.js';
import { spring } from './limbs.js';
import { Hung, Links, V, figure, painted, poses, s0, spot, turn, walker } from './nightbody.js';
export { painted };

const { sin, cos } = Math;

/* ---------- Sister Wick: she offers you her hands. The fire is behind her ---------- */
export const wick = (() => {
  const [REST, P] = poses(['1L', '1R']);
  return figure('wick', {
    h: 2.75, arms: ['1L', '1R'], REST, hover: 0.07,
    skirt: { end: [92, 372, 1560, -320, 236], stiff: [0, 26, 11, 6] },
    tails: [['v', 4, [40, 1200, -390], [0, 16, 9, 5, 3], 'chest'], ['a', 6, [130, 1390, -800], [0, 9, 6, 4.5, 3.5, 3, 2.4], 'chest'], ['b', 6, [-110, 1390, -800], [0, 9, 6, 4.5, 3.5, 3, 2.4], 'chest']],
    moves: {
      blow: [
        // she raises both hands, and lets the fire fall
        [P({ up: 0.16, p: -0.16, cp: -0.16, hp: -0.25, ht: 1.7, a1: [0.02, 0.86, 0.06, -0.3, -0.3, 0] }), P({ up: -0.04, p: 0.3, cp: 0.2, hp: 0.05, ht: 2.2, a1: [0.02, 0.1, 0.5, -0.4, -0.5, 0] })],
        // one sweep of her arm, and the braids after it
        [P({ up: 0.06, tw: -0.75, o: -0.08, hy: 0.5, ht: 1.5, a1R: [0.1, 0.4, -0.3, 0.2, -0.3, 0], a1L: [-0.2, 0.3, 0.3, 0.3, 0.2, 0] }), P({ tw: 0.8, p: 0.2, o: 0.08, hy: -0.4, ht: 2, a1R: [-0.2, 0.34, 0.5, -0.3, -0.3, 0], a1L: [0.2, 0.2, -0.3, 0, 0, 0] })],
      ],
      charge: [[P({ up: 0.1, p: -0.2, a1: [0.1, 0.2, -0.3, 0, 0, 0], ht: 1.6 }), P({ p: 0.5, cp: 0.2, hp: -0.4, a1: [0.1, 0.2, -0.45, -0.2, 0, 0], ht: 2.2 })]],
    },
    live: ({ u }) => (t, dt, x) => {
      u.uHeat.value = x.ht * (0.94 + 0.09 * sin(t * 9) + 0.06 * sin(t * 23.7));
    },
  });
})();

/* ---------- the Wax Bailiff: one fist holds a cage of fire, the other the end of its chain ---------- */
export const bailiff = (() => {
  // sx, sy, sz, sk: where the cage flies when he throws it, from his fist, and how hard. pl: his feet planted, sp: apart
  const [REST, P] = poses(['1L', '1R'], { sx: -0.3, sy: -0.9, sz: 0.1, sk: 0, pl: 0, sp: 0 });
  return figure('bailiff', {
    h: 2.5, arms: ['1L', '1R'], REST, lean: 0.6,
    skirt: { end: [0, 440, 1480, -390, 326], stiff: [0, 30, 14, 8] },
    moves: {
      // right round him, and out over the floor
      blow: [[P({ tw: -0.85, o: -0.1, cr: 0.08, p: -0.05, hy: 0.6, pl: 1, sp: 0.06, sx: -0.6, sy: -0.2, sz: -0.9, sk: 26, a1R: [0.0, 0.42, -0.28, 0, 0, 0], a1L: [-0.3, 0.2, 0.2, 0, 0, 0] }), P({ tw: 0.8, p: 0.3, o: 0.1, cr: 0.12, hy: -0.4, pl: 1, sp: 0.1, ht: 1.6, sx: 0.35, sy: -0.35, sz: 1, sk: 60, a1R: [-0.34, 0.16, 0.4, 0, 0, 0], a1L: [0.1, 0.1, -0.3, 0, 0, 0] })]],
      // up over his head, and down
      slam: [[P({ tw: -0.3, p: -0.3, cp: -0.12, hp: -0.1, cr: 0.03, pl: 1, sx: 0.1, sy: 1, sz: -0.5, sk: 30, a1R: [-0.05, 1.05, -0.1, 0, 0, 0], a1L: [-0.3, 0.6, 0.2, 0, 0, 0] }), P({ tw: 0.12, p: 0.62, cp: 0.24, hp: -0.4, cr: 0.2, pl: 1, sp: 0.08, ht: 2, sx: 0.12, sy: -0.75, sz: 0.8, sk: 70, a1R: [-0.32, 0.06, 0.56, 0, 0, 0], a1L: [-0.2, 0.1, 0.4, 0, 0, 0] })]],
      charge: [[P({ tw: 0.5, p: 0.3, cr: 0.14, hp: -0.3, sx: -0.3, sy: -0.6, sz: -1, sk: 14 }), P({ tw: 0.3, p: 0.56, cr: 0.14, hp: -0.5, sx: -0.2, sy: -0.4, sz: -1, sk: 20, a1L: [0, 0.2, 0.3, 0, 0, 0] })]],
    },
    legs: (X) => {
      const walk = walker(X, [['L', 0], ['R', 0.5]], { half: 0.3, lift: 0.2 });
      return (t, dt, x) => {
        const g = walk(t, dt, { plant: x.pl, spread: x.sp });
        X.M.body.position.y -= 0.05 * g.k * (1 - g.bob);
      };
    },
    live: (X) => {
      const { M, J, u, px } = X, cage = new Hung(J, ['cg'], px(-850, 1150, 244)), dir = V(), I = new T.Matrix3(), a = V(), b = V(), end = V(-0.02, 0.16, -0.05),
        slack = new Links(X, 'bailiff', 'iron', 25, 0.034), tail = new Links(X, 'bailiff', 'iron', 6, 0.034), key = s0(), l = cage.l[0];
      return (t, dt, x) => {
        const k = M.root.scale.y || 1, q = x.sk;
        // told in the space of the whole of him, and wanted in that of his fist
        dir.set(x.sx, x.sy, x.sz).normalize();
        J.h1R.updateWorldMatrix(true, false);
        I.setFromMatrix4(J.h1R.matrixWorld).invert();
        dir.applyMatrix3(new T.Matrix3().setFromMatrix4(M.root.matrixWorld)).applyMatrix3(I).normalize();
        cage.step(dt, k, 0.36 * k, () => (q > 1 ? q * 0.55 : 1.2), (i, v) => { if (i && q > 1) v.copy(cage.r[0]).addScaledVector(dir, l); });
        spot(M, J.h1R, a, end);
        spot(M, J.h1L, b, end);
        slack.set(a, b, 0.05);
        a.copy(b);
        a.y -= 0.36;
        a.x += 0.05 * sin(t * 1.7) - X.feel.side * 0.03;
        a.z += 0.05 * cos(t * 1.3) - X.feel.fore * 0.04;
        tail.set(b, a, 0.05);
        turn(J.key, 0.1 * sin(t * 1.9) - 0.1 * x.p, 0, 0.12 * sin(t * 1.4) - 0.05 * X.feel.side);
        u.uHeat.value = x.ht * (0.95 + 0.07 * sin(t * 11) + 0.05 * sin(t * 27));
      };
    },
  });
})();

/* ---------- the Snuffer: it walks until there is a light under it, and sits down ---------- */
export const snuffer = (() => {
  // np lifts the bell on its yoke, hp tips its mouth
  const [REST, P] = poses([], { pl: 0, sp: 0, gy: 0 });
  return figure('snuffer', {
    h: 2.8, arms: [], REST, lean: 0.4,
    moves: {
      // up, mouth open, and down over whoever stands there
      slam: [[P({ cr: -0.14, tip: -0.1, np: -0.62, hp: -0.5, pl: 1, ht: 1.9, gy: 5 }), P({ cr: 0.36, out: 0.25, tip: 0.1, np: 0.34, hp: 0.05, pl: 1, sp: 0.16, ht: 2.6, gy: 14 })]],
      // it swings it as if it were still in a tower
      blow: [
        [P({ tw: -1.25, o: -0.35, np: -0.25, hp: -0.3, ho: 0.4, pl: 0.6, ht: 1.5, gy: 4 }), P({ tw: 1.35, o: 0.35, np: 0.05, hp: -0.6, ho: -0.5, pl: 0.6, ht: 2.2, gy: 12 })],
        [P({ np: 0.3, hp: 0.4, cr: 0.1, pl: 1, ht: 1.5, gy: 4 }), P({ np: -0.35, hp: -0.85, cr: -0.06, out: 0.2, pl: 1, ht: 2.6, gy: 12 })],
      ],
      charge: [[P({ cr: 0.16, out: -0.25, np: -0.2, hp: -0.4, ht: 1.6, gy: 6 }), P({ cr: 0.1, out: 0.2, np: -0.1, hp: -0.7, ht: 2.4, gy: 16 })]],
    },
    legs: (X) => {
      const walk = walker(X, [['FL', 0], ['BR', 0.08], ['FR', 0.5], ['BL', 0.58]], { half: 0.34, lift: 0.26, stance: 0.6 });
      return (t, dt, x) => {
        const g = walk(t, dt, { plant: x.pl, spread: x.sp });
        X.M.body.position.y -= 0.05 * g.k * (1 - 0.5 * g.bob);
      };
    },
    live: (X) => {
      const { J, u, px, M, feel } = X, a = new Hung(J, ['ca'], px(215, 1060, -330)), b = new Hung(J, ['cb'], px(-215, 1060, -330));
      let go = 0;
      return (t, dt, x) => {
        // its works run while it moves
        go += dt * (0.5 + x.gy + 2.2 * Math.hypot(feel.fore, feel.side));
        turn(J.gl, go, 0, 0);
        turn(J.gr, go, 0, 0);
        turn(J.orb, 0, go * 0.5 + t * 0.3, 0);
        for (const c of [a, b]) c.step(dt, M.root.scale.y || 1, 0, () => 1);
        u.uHeat.value = x.ht * (0.9 + 0.12 * sin(t * 2.1) + 0.07 * sin(t * 13));
      };
    },
  });
})();

/* ---------- the Uncounted Soul: he holds the light, and it is the other one who strikes ---------- */
export const uncounted = (() => {
  // sr, st, sy: his staff pitched, leaning, lifted. dx, dy, dz: the other one, from where it stands; dp: bowed; dh: its head
  const [REST, P] = poses(['1L', '1R', '2L', '2R'], { sr: 0, st: 0, dx: 0, dy: 0, dz: 0, dp: 0, dh: 0, dw: 0 });
  return figure('uncounted', {
    h: 2.8, arms: ['1L', '1R', '2L', '2R'], REST, lean: 0.8,
    skirt: { end: [84, 500, 1744, -390, 330], stiff: [0, 26, 12, 8] },
    tails: [['w', 3, [190, 1580, -600], [0, 10, 5, 3]]],
    moves: {
      blow: [
        // its left arm, over the whole of him
        [P({ tw: 0.2, p: 0.05, hp: 0.15, ht: 0.7, dw: 0.5, dy: 0.12, dz: -0.1, dh: -0.2, a2L: [0.35, 0.95, -0.2, -0.3, -0.4, 0], a2R: [0.1, 0.2, 0.1, 0.2, 0, 0] }), P({ tw: -0.1, p: 0.12, hp: 0.1, ht: 1.5, dw: -0.5, dz: 0.3, dp: 0.35, dh: -0.2, a2L: [-0.6, -0.1, 1.05, 0.5, 0.2, 0], a2R: [0.2, 0.1, -0.1, 0, 0, 0] })],
        // and its right
        [P({ tw: -0.2, p: 0.05, hp: 0.15, ht: 0.7, dw: -0.5, dy: 0.12, dz: -0.1, dh: -0.2, a2R: [0.3, 0.95, -0.2, -0.3, -0.4, 0], a2L: [0.1, 0.2, 0.1, 0.2, 0, 0] }), P({ tw: 0.1, p: 0.12, hp: 0.1, ht: 1.5, dw: 0.5, dz: 0.3, dp: 0.35, dh: -0.2, a2R: [-0.7, -0.1, 1.05, 0.5, 0.2, 0], a2L: [0.2, 0.1, -0.1, 0, 0, 0] })],
      ],
      // both of its fists; or he brings down the staff, and the light goes out over the floor
      slam: [
        [P({ p: -0.1, hp: -0.1, ht: 2, st: 0.05, a1R: [0.02, 0.36, 0.06, 0, 0, 0], dy: 0.25, dp: -0.2, dh: -0.2, a2: [0.1, 1.1, 0.1, 0.8, -0.3, 0] }), P({ p: 0.22, cr: 0.06, hp: 0.1, ht: 3, sr: 0.12, a1R: [0.02, -0.02, 0.16, 0, 0, 0], dy: -0.05, dz: 0.35, dp: 0.55, dh: -0.4, a2: [-0.16, -0.35, 0.95, 1, 0.2, 0] })],
      ],
      charge: [[P({ p: 0.1, ht: 1.4, sr: -0.2, dy: 0.1, dz: -0.2, a2: [0.3, 0.3, -0.3, -0.3, 0, 0] }), P({ p: 0.4, cp: 0.1, hp: -0.3, ht: 2, sr: 0.5, a1R: [0, 0.1, 0.4, 0, 0, 0], dy: 0.1, dz: 0.3, dp: 0.4, dh: -0.4, a2: [0.1, 0.2, 0.8, -0.3, 0, 0] })]],
    },
    live: (X) => {
      const { M, J, u, feel, px } = X, grip = px(-452, 890, 196).applyMatrix4(J.h1R.inv), g = V(), I = new T.Matrix4(), s = ['x', 'y', 'z'].map(() => s0()), D = J.dm.at.clone();
      return (t, dt, x) => {
        // the staff stands in his hand, whatever his hand does
        J.h1R.updateWorldMatrix(true, false);
        J.st.position.copy(g.copy(grip).applyMatrix4(J.h1R.matrixWorld).applyMatrix4(I.copy(M.body.matrixWorld).invert()));
        turn(J.st, x.sr - 0.3 * M.body.rotation.x + 0.02 * sin(t * 0.9), 0, x.st + 0.02 * sin(t * 0.7));
        // it follows a little late, and breathes
        const [a, b, c] = s;
        J.dm.position.set(D.x + spring(a, x.dx - feel.side * 0.08 + 0.05 * sin(t * 0.5), 30, 8, dt), D.y + spring(b, x.dy + 0.05 * sin(t * 0.8), 40, 9, dt), D.z + spring(c, x.dz - feel.fore * 0.07, 40, 9, dt));
        turn(J.dm, 0.4 * x.dp, 0.5 * x.dw, 0.03 * sin(t * 0.6));
        turn(J.dc, 0.6 * x.dp + 0.03 * sin(t * 1.1), 0.5 * x.dw, 0.03 * sin(t * 0.7 + 1));
        turn(J.dn, 0.5 * x.dh, -0.4 * x.dw, 0);
        turn(J.dh, 0.5 * x.dh, -0.3 * x.dw + 0.12 * sin(t * 0.43), 0.08 * sin(t * 0.61));
        u.uHeat.value = x.ht * (0.93 + 0.07 * sin(t * 8.3) + 0.05 * sin(t * 21));
      };
    },
  });
})();
