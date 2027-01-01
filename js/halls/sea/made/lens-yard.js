// What is left on the outer banks of the light. The two cradles use
// the same prismatic sections as the depot. The winding drums stand
// lower on either side so the tower remains visible above them.
import { at } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { B, F, St, W, place } from './parts.js';

const green = ['brass', [0.21, 0.31, 0.24]];
const sides = [-1, 1];

function bed(k, p, a, half) {
  // Interlock the two courses. Both ends of every rail bear on stone.
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const q = at(p, a, half * (i - 1.5) / 2, s * 1.06);
      k.box(q, half / 2 - .025, 2.09, -.84, 1.09, St(i === 1 ? 'wall' : 'stone'), a);
    }
    k.box(at(p, a, half * s / 2), half - .025, 4.17, .25, .32, St('wall'), a);
    k.box(at(p, a, 0, 1.42 * s), 2 * half - .11, .44, .57, .23, W('timber'), a);
  }
}

function cradle(k, p, a, r) {
  bed(k, p, a, r + 1.04);
  const P = place(k, p, a), y = r + .73;
  for (const s of sides) {
    const u = s * (r + .36), hinge = at(p, a, u);
    k.box(hinge, .59, 3.53, .8, .31, F('iron'), a);
    k.box(hinge, .48, .59, 1.11, y - .87, green, a);
    for (const e of sides) {
      k.tube([P(u, 1.08, e * 1.42), P(u, y - .1, 0)], .118, F('rust'));
      k.drum(at(hinge, a, 0, e * 1.42), .14, 1.09, .12, B('aged'), 6);
    }
    k.spindle(P(u + s * .44, y), P(.922 * r * s, y),
      [[0, 0], [.24, 0], [.33, .16], [.33, .72], [.16, .72], [.16, 1]], B('aged'));
  }
  WORKS.fresnel(k, p, a, y, r, true);
}

function windlass(k, p, a, r) {
  bed(k, p, a, 3.38);
  const P = place(k, p, a), y = r + 1.14;
  for (const s of sides) {
    const u = s * 2.27;
    k.box(at(p, a, u), .7, 3.46, .8, .27, St('stone'), a);
    k.box(at(p, a, u), .58, .68, 1.07, y - .82, green, a);
    for (const e of sides)
      k.tube([P(u, 1, 1.46 * e), P(u, y, 0)], .19, F('iron'));
    k.spindle(P(1.71 * s, y), P(2.81 * s, y),
      [[.4, 0], [.61, .12], [.61, .81], [.48, .81], [.48, 1], [0, 1]], B('aged'));
  }
  k.spindle(P(-1.76, y), P(1.76, y), [[.32, 0], [.32, .04], [r, .04],
    [r, .12], [.57 * r, .12], [.57 * r, .88], [r, .88], [r, .96], [.32, .96], [.32, 1]], F('rust'), {n: 26});
  const turns = 10, rope = Array.from({length: 141}, (_, i) => {
    const t = i / 140, theta = turns * 2 * Math.PI * t;
    return P((t - .5) * 2.42, y + .62 * r * Math.cos(theta), .62 * r * Math.sin(theta));
  });
  k.tube(rope, .113, ['rope', [.33, .23, .14]], {n: 5});
}

export function lensYard(k, centre, radius, berth, bank, gear) {
  // Face the machinery across the water towards the actual raft.
  // The banks have a 7 m exclusion, even when the nearest berth
  // moves round to clear the gangplank or the observation platform.
  for (const [i, [degrees, offset, r]] of [[-53, 10, 2.86], [41, 9, 2.43],
    [-91, 15, 1.38], [86, 13, 1.11]].entries()) {
    const p = berth(k, centre, degrees, radius + offset, 7);
    if (!p) continue;
    const a = Math.atan2(p[0] - centre[0], centre[1] - p[1]);
    bank(k, p, 8, i + 1);
    if (i < 2) cradle(k, p, a, r);
    else windlass(k, p, a, r);
    // A half buried bronze drive, teeth sunk in the crust. The offset
    // is orthogonal to the frame, leaving the feet of the cradle clear.
    const q = at(p, a, (i % 2 ? -1 : 1) * 3.69, 3.59);
    gear(k, q, a, 1.36, .38);
  }
}
