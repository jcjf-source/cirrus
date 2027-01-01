// Keep It Dark. The three lights hang from different supports, all
// with the same turned brass fittings and dark iron bars.
import { at, polar, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { INK } from './materials.js';
import { B, F, St, W, fire, lantern, place, rivet, shade } from './parts.js';
import { pinnedChain } from './mooring-works.js';

const { PI, sin, cos, abs } = Math;
const dark = F('black'), iron = shade(F('iron'), .67), bronze = B('aged');

// Cap each anchor eye and the stock axle with a transverse clevis.
// The pair of short chains run on opposite faces of the crossed stocks.
WORKS.yokeChain = (k, p, a, s) => {
  const P = place(k, p, a), x = 3.17 * s;
  for (const [u, y, d] of [[x, 9.28, 0], [0, 10.46, .82]]) {
    k.spindle(P(u, y, s * d), P(u, y, s * .91), [[.17, 0], [.16, .72],
      [.23, .72], [.23, 1], [0, 1]], bronze);
    k.spindle(P(u, y, s * .91), P(u, y, s * 1.13), [[.035, 0], [.035, .74],
      [.085, .77], [.085, .95], [0, 1]], iron, {n: 8});
  }
  pinnedChain(k, at(p, a, x, s), at(p, a, 0, s), 9.28, 10.46, 1.46, .245);

  // A loose end on a strap around the wooden crosspiece. Its alternating
  // links remain in the stock's two local planes, even on the leant yoke.
  const u = 3.3212 * s, z = -1.14 * s;
  k.box(at(p, a, u, z), .72, .23, 6.95, .77, bronze, a);
  for (let j = 0; j < 4; j++) {
    const t = a + j * PI / 2;
    k.link(P(u, 6.68 - j * .515, z), [0, 1, 0], [cos(t), 0, sin(t)],
      .302, .153, .044, j ? iron : bronze);
  }
};

WORKS.anchorLantern = (k, p, a) => {
  const P = place(k, p, a);
  // The top link seats in a bearing under the stock axle.
  k.lathe(p, 9.78, [[0, 0], [.22, 0], [.31, .08], [.25, .32]], bronze);
  for (const [y, l, t] of [[9.54, .334, a], [9.06, .288, a + PI / 2], [8.64, .262, a]])
    k.link(P(0, y), [0, 1, 0], [-sin(t), 0, cos(t)], l, .212, .071, iron, 8);
  // Widen only the lantern, pivoting at the final link. The clevis,
  // crossed stocks and full five-metre gap between the flukes stay put.
  // The lowest finial hangs 4.08 m clear of the passage.
  const rise=1.18;
  k=k.warp({o:[p[0],8.46*(1-rise),p[1]],scale:[1.7,rise,1.7]});
  k.lathe(p, 4.75, [[0, 0], [.1, 0], [.22, .13], [.19, .22], [.36, .24],
    [.53, .39], [.96, .49], [1.01, .53], [1.01, .61], [.88, .67], [0, .67]], bronze,
    {n: 32, a, flute: .04, lobes: 8});
  k.lathe(p, 5.28, [[.98, 0], [1.05, .035], [1.05, .125], [.98, .16],
    [.88, .17]], dark, {n: 24, a});
  const glass = ['ember', INK.amber];
  for (let i = 0; i < 8; i++) {
    const t = a + i * PI / 4, b = t + PI / 8;
    const R = place(k, p, t), Q = place(k, p, b);
    // The panes are flat between the eight ribs. The golden centre of
    // each pane falls off to deep orange at its leaded edges.
    k.sheet(Array.from({length: 11}, (_, j) =>
      Array.from({length: 7}, (_, h) => Q(.86, 5.43 + .223 * j, (h - 3) * .118))),
    glass, {tone: (v, u) => .42 + 1.12 * sin(v * PI) * (.15 + .85 * sin(u * PI))});
    k.tube([R(.93, 5.36), R(.93, 7.71)], .072, dark);
    k.tube([Q(.884, 7.06, -.35), Q(.884, 7.31, -.27), Q(.884, 7.51),
      Q(.884, 7.31, .27), Q(.884, 7.06, .35)], .029, bronze);
    for (const y of [5.53, 7.59])
      rivet(k, R(.99, y), [cos(t), 0, sin(t)], .072, B());
  }
  for (const y of [5.5, 6.13, 6.91, 7.56])
    k.lathe(p, y - .05, [[.88, 0], [1, 0], [1.01, .07], [.98, .095], [.88, .095]], bronze, {n: 8, a});
  // Slotted copper shades overlap around the central chimney.
  k.lathe(p, 7.65, [[0, 0], [1.08, 0], [1.08, .13], [.81, .19],
    [.5, .5], [.18, .83], [0, .84]], dark, {n: 24, a});
  for (const [y, r] of [[7.79, 1.02], [7.98, .84], [8.17, .63]])
    k.lathe(p, y, [[r - .18, 0], [r, 0], [r, .055], [r - .23, .166],
      [r - .41, .17]], B(), {n: 32, a, flute: .034, lobes: 8});
  k.lathe(p, 8.31, [[.37, 0], [.34, .06], [.14, .15], [0, .15]], bronze);
  fire(k, P(0, 6.42), 2.17, {reach: 13.1, halo: 1.8});
};

// The altar's low bowl echoes the suspended light without obstructing
// the long view. The inlaid rays follow the same joints as its paving.
WORKS.beaconDais = (k, p) => {
  k.heavy.push([...p, 1.79]);
  k.lathe(p, 0, [[1.75, 0], [1.75, .17], [1.67, .23], [1.57, .23],
    [1.41, .42], [0, .42]], St('wall'), {n: 24});
  k.lathe(p, .42, [[1.24, 0], [1.24, .17], [1.05, .22], [.85, .75],
    [1.13, .99], [1.1, 1.12]], St('stone'), {n: 48, flute: .09, lobes: 12});
  k.lathe(p, 1.34, [[.88, 0], [1.09, 0], [1.29, .31], [1.37, .34],
    [1.37, .49], [1.22, .57], [.83, .57], [.75, .52], [0, .52]], bronze, {n: 32});
  k.lathe(p, 1.84, [[.72, 0], [.78, .13], [.7, .24], [.5, .31], [0, .36]],
    ['ember', INK.amber], {n: 24, tone: t => .34 + .83 * t});
  fire(k, k.v(p, 2.05), 1.12, {reach: 7});
  for (let i = 0; i < 12; i++) {
    const d = i * 30 - 3.44, a = rad(d - 90), P = place(k, p, a);
    if (!(i % 2)) {
      k.section(p, a, [[.78, .42], [1.38, .42], [1.38, .56],
        [1.07, 1.44], [.82, 1.5]], .25, iron);
      k.tube([P(1.37, .49), P(1.35, .62), P(1.08, 1.42)], .044, B());
      k.lathe(polar(p, 1.24, d), 1.83, [[.116, 0], [.116, .16], [.05, .3], [0, .32]], B(), {n: 6});
    }
    k.box(polar(p, 3.51, d), 3.33, .069, .005, .015, bronze, a);
    k.ring(p, 5.61, .073, .003, .027, iron, d + .9, d + 29.1, 8);
  }
};

// Both the broken cellar and cape have a work light slung from a beam.
function hanger(k, p, y, drop, s) {
  const P = place(k, p, 0);
  k.box(p, .23, .41, y - .1, .55, bronze);
  k.tube([P(0, y), P(0, y - drop)], .035, iron);
  lantern(k, P(0, y - drop - 1.21 * s), s, {strength: .86, reach: 8, halo: .85});
}

WORKS.cellarLights = (k, p) => {
  // Join the two remaining hoops with a ridge and two purlins.
  const r = 7.46 - .43 / 2;
  for (const t of [-PI / 4, 0, PI / 4]) {
    const q = at(p, 0, 0, r * sin(t)), y = 3.55 + r * cos(t);
    k.box(q, 4.87, .36, y - .17, .34, W('timber'));
    for (const dx of [-1.83, 1.83]) k.box(at(q, 0, dx), .19, .395, y - .2, .4, iron);
    if (!t) hanger(k, q, y - .17, 1.78, 1.56);
  }
};

WORKS.signalLight = (k, mast) => {
  const P = place(k, mast, 0), beam = x => 8.89 - .143 * (x + 5);
  hanger(k, at(mast, 0, -4.32), beam(-4.32), .82, 1.55);
  k.tube([P(-4.3, beam(-4.3) + .38), P(0, 10.1), P(4.3, beam(4.3) + .38)], .054, iron);
  // A torn signal cloth at the other end hangs from the same sloping yard.
  k.sheet(Array.from({length: 13}, (_, i) => Array.from({length: 17}, (_, j) => {
    const x = 2 + j * .16, v = i / 12, l = 2.66 - .17 * abs(j - 8) - .16 * sin(j * 4);
    return P(x, beam(x) + .06 - l * v, v * (.72 + .15 * sin(j * 1.3 + v)));
  })), ['cloth', [.42, .23, .12]], {both: true});
};
