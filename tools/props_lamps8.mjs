// The Thousand Lamps, batch G: its skyline, after concept-art/realms/03_thousand_lamps/mockup_promenade_bold.jpg.
// The iron over the walk. The tower, the cloister and the niche have files of their own (props_lamps9 to 11).
import { PI, add, curve, mix } from './propkit.mjs';
import { SQUARE, both, chain, hoop, ring, sag, sweep, times } from './propkit2.mjs';
import { BR, FE } from './props_lamps.mjs';

const slab = (g, p, s, o = {}) => g.box(p, s, { tile: 'worn', bevel: 0.05, T: 5, ...o });

/* ---------- iron ---------- */
function crane(make) {
  make('lamps', 'lampCrane', (g) => {
    const D = { ...FE, c: 0.95 }, A = [0.5, 1.1], B = [8.4, 6.6], up = (t, k) => [mix(A[0], B[0], t) - 0.57 * k, mix(A[1], B[1], t) + 0.82 * k], deep = (t) => mix(0.95, 0.24, t), wide = (t) => mix(0.5, 0.16, t);
    slab(g, [0, 0.16, 0], [2.1, 0.32, 1.7], { tile: 'iron' }); g.lathe([[0.62, 0.3], [0.62, 0.52], [0.5, 0.6], [0.5, 0.86]], { n: 12, tile: 'iron' }); g.box([-0.2, 1.06, 0], [1.9, 0.4, 1.24], { tile: 'wood', bevel: 0.04 }); g.box([-1.1, 1.5, 0], [0.74, 0.8, 1.1], { tile: 'iron', bevel: 0.05 });
    both((s) => {
      const low = (t) => [...up(t, 0), s * wide(t)], high = (t) => [...up(t, deep(t)), s * wide(t) * 0.8];
      g.bar(low(0), low(1), 0.17, D); g.bar(high(0), high(1), 0.13, D);
      times(9, (i) => { const a = i / 9, b = (i + 1) / 9; g.bar(i % 2 ? low(a) : high(a), i % 2 ? high(b) : low(b), 0.075, D); g.bar(low(b), high(b), 0.06, D); });
      g.bar([-0.9, 1.2, s * 0.5], [-0.5, 4.3, s * 0.12], 0.14, D); g.bar([0.6, 1.2, s * 0.5], [-0.5, 4.3, s * 0.12], 0.12, D);
      g.bar([-0.5, 4.25, s * 0.1], high(0.93), 0.045, D); g.bar([-0.5, 4.25, s * 0.1], high(0.5), 0.04, D);
    });
    times(5, (i) => { const t = (i + 0.5) / 5; g.bar([...up(t, 0), -wide(t)], [...up(t, 0), wide(t)], 0.06, D); });
    for (const [x, y, r] of [[-0.5, 4.32, 0.24], [B[0] + 0.05, B[1] + 0.1, 0.36], [-1.1, 1.95, 0.32]]) g.at({ p: [x, y, -0.09], r: [PI / 2, 0, 0] }, () => g.lathe([[r, 0], [r, 0.03], [r * 0.8, 0.07], [r * 0.8, 0.11], [r, 0.15], [r, 0.18]], { n: 12, tile: 'iron' }));
    const tip = [B[0] + 0.38, B[1] + 0.05, 0], hang = 3.9; both((s) => g.bar(add(tip, [0, 0, s * 0.05]), add(tip, [0, -hang, s * 0.05]), 0.035, D));
    g.box(add(tip, [0, -hang - 0.24, 0]), [0.36, 0.5, 0.26], { tile: 'iron', bevel: 0.05 }); g.tube(curve([[0, -0.48], [0.02, -0.74], [0.2, -0.9], [0.26, -1.1], [0.08, -1.26], [-0.14, -1.16], [-0.16, -1.0]].map(([x, y]) => add(tip, [x, y - hang, 0])), 3), (t) => mix(0.065, 0.03, t), { n: 5, tile: 'iron' });
  }, { reach: 0.6, deep: 0.35, origin: 'base' });
}
// An arm off a wall. What hangs from it has its top at [4.2, 0, 0]
function arm(make) {
  make('lamps', 'lampArm', (g) => {
    g.box([0.1, 2.35, 0], [0.2, 2.5, 0.5], { ...FE, bevel: 0.04 }); g.box([2.3, 3.36, 0], [4.7, 0.3, 0.28], { ...FE, bevel: 0.04 }); g.box([4.3, 3.36, 0], [0.62, 0.5, 0.46], { ...FE, bevel: 0.05 }); both((s) => g.box([2.2, 3.36, s * 0.16], [4.2, 0.1, 0.05], { ...BR, bevel: 0.015 }));
    sweep(g, curve([[0.16, 1.2, 0], [0.62, 1.42, 0], [1.24, 2.0, 0], [1.96, 2.74, 0], [2.96, 3.2, 0]], 5), SQUARE(0.17, 0.2), { ...FE, up: [0, 0, 1] });
    ring(g, hoop(0.46, 0, 18, 'z').map((p) => add(p, [0.78, 2.66, 0])), 0.05, { n: 4, ...FE }); ring(g, hoop(0.24, 0, 14, 'z').map((p) => add(p, [1.66, 3.0, 0])), 0.04, { n: 4, ...FE });
    ring(g, hoop(0.17, 0, 10, 'z').map((p) => add(p, [4.2, 2.98, 0])), 0.045, { n: 4, ...FE }); chain(g, [[4.2, 2.86, 0], [4.2, 0.08, 0]], { L: 0.36, r: 0.04 });
    chain(g, sag([4.2, 1.1, 0], [0.2, 1.7, 0], 0.7, 10), { L: 0.32, r: 0.032 });
  }, { reach: 0.5, deep: 0.3, origin: 'base' });
}

export const LAMPS_G = [crane, arm];
