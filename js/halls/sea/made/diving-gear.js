// Pearl Divers. Keep the working gear and the green glass visible all
// the way from the net quay to the pair of bell wells on the pool bed.
import { at, angle, len } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { mix3, pick } from './bench.js';
import { B, F, OLD, ROPE, W, place, shade } from './parts.js';

const { sin, cos, PI, hypot } = Math;

// A hanging net cut on the bias. The floats, knotted cords and weighted
// footrope share a catenary so that even the ends of torn cords are tied.
function fishingNet(k, p, q, high, depth, n) {
  const L = len(p, q), P = place(k, p, angle(p, q)), rows = Math.round(depth / .7);
  const point = (i, j) => {
    const u = i / n, v = j / rows, sag = 4 * u * (1 - u);
    return P(L * u, high - depth * v - sag * (.95 - .21 * v),
      sag * (.26 * sin(PI * v) + .14 * v * sin(3 * PI * u)));
  };
  for (const j of [0, rows]) {
    k.tube(Array.from({length: n + 1}, (_, i) => point(i, j)), .068, ROPE);
    for (let i = 1; i < n; i += 2) {
      const r = j ? .105 : .165;
      k.spindle(point(i - .19, j), point(i + .19, j),
        [[.06, 0], [r, .14], [r, .86], [.06, 1]], j ? F('black') : W('oak'), {n: 8});
    }
  }
  for (const i of [0, n]) k.tube([point(i, 0), point(i, rows)], .05, OLD);
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    if (j > rows * .52 && pick(i, j, p[0]) < .12) continue;
    const center = point(i + .5, j + .5);
    for (const e of [0, 1]) {
      k.tube([point(i + e, j), center, point(i + 1 - e, j + 1)], .023, OLD, {n: 4, cap: false});
    }
  }
}

// A flooded square well inside the davit's blocked footprint. This water
// is under the boards, separate from the nine walkable pools on the salt.
function bellWell(k, p, a, drop) {
  const Q = (x, z) => at(p, a, x, z), P = place(k, drop, a);
  const rim = 1.85, half = 1.75, pad = 3.98;
  // Leave the well free of windblown shells and keep the salt low
  // where the divers step off the working end of the platform.
  (k.boardBeds ??= []).push([...p, 5]);
  k.heavy.push([...p, 5], [...Q(8, 0), 4.3]);
  for (const s of [-1, 1]) {
    k.box(Q(0, 2.42 * s), 2 * pad, 1.12, -.13, .42, W('tar'), a);
    k.box(at(drop, a, s * rim), .23, 3.54, -.12, .54, W('tar'), a);
    k.box(at(drop, a, 0, s * rim), 3.92, .22, .14, .32, W('tar'), a);
  }
  k.box(Q(-2.05, 0), 3.86, 3.8, -.13, .42, W('tar'), a);
  // Two continuous strakes on each side and cut ends along the opening.
  for (let i = -5; i <= 5; i++) {
    const z = i * .542, ink = shade(W('oak'), .7 + .45 * pick(i, p[0]));
    if (Math.abs(i) >= 4) k.box(Q(0, z), pad * 2, .51, .28, .16, ink, a);
    else {
      k.box(Q(-2.04, z), 3.86, .51, .28, .16, ink, a);
      k.box(Q(3.89, z), .19, .51, .28, .16, ink, a);
    }
  }
  // The bronze caps pin the four corners without crossing the bell mouth.
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const corner = at(drop, a, s * rim, t * rim);
    k.box(corner, .29, .81, .43, .08, F('iron'), a);
    k.box(at(corner, a, -.31 * s), .46, .29, .445, .065, F('iron'), a);
    for (const [u, v] of [[0, .23], [0, -.23], [-.36 * s, 0]]) {
      k.lathe(at(corner, a, u, v), .5, [[.055, 0], [.06, .04], [0, .065]], B('aged'), {n: 7});
    }
  }
  // The porthole colours break into short reflected streaks on the brine.
  const n = 28, width = 2 * half + .03;
  const water = Array.from({length: n + 1}, (_, i) => Array.from({length: n + 1}, (_, j) => {
    const x = width * (j / n - .5), z = width * (i / n - .5);
    return P(x, .103 + .015 * sin(hypot(x, z) * 16 + .42 * sin(6 * x + z)), z);
  }));
  k.sheet(water, ['nacre', [1, 1, 1]], {
    tint: (u, v) => {
      const r = hypot(u - .5, v - .5), ring = sin(r * 53 + sin(21 * u));
      const shine = (.5 + .5 * ring) ** 3 * Math.max(0, 1 - Math.min(Math.abs(u - .5), Math.abs(v - .5)) * 9);
      return mix3([.012, .055, .058], [.18, .68, .46], .2 * r + shine * .85);
    },
  });
}

// The two halves of the channel each carry a working jib on the surviving
// central gun deck. Plant it between frames and lift the bell over the sea.
function channelHoist(k, p, a, side) {
  const foot = at(p, a, -3.305, -2.76), axis = a + PI / 2, P = place(k, foot, axis);
  const y = 7, h = side > 0 ? 15.2 : 13.8, arm = side > 0 ? 14.4 : 15.6;
  const Q = (x, v = 0) => at(foot, axis, x, v), drop = Q(arm);
  k.box(foot, 3.42, 4.7, y - .18, .46, W('tar'), axis);
  k.box(foot, 1.01, 1.02, y, h - y + 1.01, W('timber'), axis);
  k.box(Q(arm * .5 - .4), arm + 2.4, .81, h - .42, .84, W('oak'), axis);
  k.beam([P(0, y + .7), P(arm * .56, h - .35)], .65, .72, W('timber'));
  for (const s of [-1, 1]) {
    k.beam([P(-1.3, y + .24, s * 2), P(0, h - 1.7, .25 * s)], .34, .38, W('oak'));
    k.tube([P(-1.4, y + .25, 2 * s), P(0, h + .87, .53 * s), P(arm - .95, h + .36, .32 * s)], .07, ROPE);
    k.box(Q(arm, .44 * s), .84, .13, h - 1.07, 1.56, F('iron'), axis);
  }
  for (const x of [-1.1, .72, arm * .54, arm - .84])
    k.box(Q(x), .32, .93, h - .48, .96, F('rust'), axis);
  k.spindle(P(arm, h - .79, -.59), P(arm, h - .79, .59),
    [[.16, 0], [.16, .2], [.49, .23], [.49, .77], [.16, .8], [.16, 1]], B('aged'));
  WORKS.chain(k, drop, drop, h - .98, h - 3.78, 0, .245);
  const raised = Object.create(k);
  raised.y = k.y + h - 8.58;
  WORKS.bell(raised, drop, axis);
}

Object.assign(WORKS, { channelHoist, fishingNet, bellWell });
