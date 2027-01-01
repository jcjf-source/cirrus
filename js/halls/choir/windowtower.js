// The front of a tower that is built round one window: buttresses in steps at its corners, a window that lies deep behind three arches, and a steep gable
// over it. It is set before the wall that dress.js makes, so the hall below sees shadow and edges where there was one flat face.
import { PRO, shade } from './bench.js';
import { INK } from './materials.js';
import { rooted } from './mountings.js';
import { turn } from '../vigil/masonry.js';
import * as P from './parts.js';

const { min, max, abs } = Math, SIDES = [-1, 1], LOW = -30;
// w, h, y, d, gw, sill: those of the window (greybox/organ.js). tall: how far its pinnacles rise above the wall
export const towerFront = (c) => (p, w, h, y, { angle = 0, d = 7, gw = 10, sill = 9, tall = 7 } = {}) => {
  c.plan.later(p, (Q) => Q.B.as('tower front', () => {
    const { B } = Q, F = B.at(p.x, 0, p.y, turn(angle)), z = d / 2, gh = h * 0.72, sp = min(gw * 1.02, gh * 0.5), spring = y + sill + gh - sp, foot = y + sill - 1.2, X = w / 2 - 0.7, order = (i) => 0.7 + i * 0.75;
    rooted(B, p.x, p.y, w + 2, d + 5);
    // the corners: four steps, each narrower than the one under it, with a slope of pale stone to shed the rain, and a pinnacle on the last
    const steps = [[LOW, y - 1, 3.4, 3], [y - 1, y + h * 0.3, 3, 2.5], [y + h * 0.3, y + h * 0.58, 2.7, 1.9], [y + h * 0.58, y + h * 0.84, 2.4, 1.3]];
    for (const s of SIDES) for (const e of SIDES) { steps.forEach(([a, b, t, out], i) => { const G = F.child([s * X, 0, e * (z + out / 2 - 0.3)]); G.loft([0, a, 0], t, out + 0.6, [[0, 0], [0, b - a]], INK.stone, { coat: 'wall' }); G.loft([0, b - 0.3, 0], t, out + 0.6, [[0.02, 0], [0.2, 0.14], [0.2, 0.4], [-0.3, 1.1]], INK.pale, { coat: 'carved' });
        if (!i || e < 0) return; const q = t * 0.56, hi = b - 1.6, L = P.outline(q, max(a + 1.6, hi - 7), hi - q, q, 0, 5), f = out / 2 + 0.3; G.pane(L, f + 0.012, 'chalk', (u, v) => [u, v], shade(INK.dark, 0.34)); G.draw(L.map(([u, v]) => [u, v, f + 0.03]), PRO.mould(0.22, 0.24), INK.pale, { ends: false }); });
      P.pinnacle(F.child([s * X, 0, e * (z + 0.35)]), 1.9, y + h * 0.84, y + h + tall * 0.45, tall * 0.7, { far: e < 0 }); }
    // three arches, each standing further out than the one within it
    for (let i = 0; i < 3; i++) { const t = 0.45 + i * 0.5, L = P.outline(gw, foot, spring, sp, order(i), 9); F.draw(L.map(([u, v]) => [u, v, z + t / 2 - 0.05]), PRO.bar(0.78, t), i % 2 ? INK.pale : INK.stone, { face: [0, 0, 1], coat: 'carved', joint: 1.2 }); if (i) F.draw(P.outline(gw, foot, spring, sp, order(i) - 0.42, 9).map(([u, v]) => [u, v, z + t - 0.04]), PRO.bead(0.07), INK.gold, { face: [0, 0, 1], ends: false }); }
    F.loft([0, foot - 0.7, z + 0.6], gw + 5, 1.5, [[0, 0], [0.2, 0.3], [0.2, 0.6], [-0.3, 1.1]], INK.pale, { coat: 'carved' }); // the sill
    // the gable: a pierced ring in its head, leaves up its edges
    const o = order(2) + 0.3, arch = P.outline(gw, spring, spring, sp, o, 9).slice(1, -1), crown = max(...arch.map(([, v]) => v)), half = gw / 2 + o + 0.15, peak = crown + 6.4, zg = z + 0.5; F.plate([[half, spring], [0, peak], [-half, spring], ...[...arch].reverse().filter(([u]) => abs(u) < half)], zg, 0.8, INK.stone, { coat: 'wall' });
    for (const s of SIDES) { F.draw([[s * (half + 0.2), spring - 0.3, zg + 0.1], [0, peak + 0.25, zg + 0.1]], PRO.bar(0.5, 1.1), INK.pale, { face: [0, 0, 1], coat: 'carved' }); for (let i = 1; i < 7; i++) { const t = i / 7; P.crocket(F, [s * (half + 0.3) * (1 - t), spring + (peak - spring) * t + 0.2, zg], 1, [0, 0, s * -0.6]); } } P.finial(F, [0, peak + 0.2, zg], 2.4, INK.gold);
    { const r = 0.95, v = crown + 2.1; F.pane(P.circle(0, v, 0, r, 18).map(([a, b]) => [a, b]), zg + 0.42, 'chalk', (a, b) => [a, b], INK.soot); F.draw(P.circle(0, v, zg + 0.45, r, 20), PRO.mould(0.3, 0.3), INK.pale, { closed: true, ends: false }); }
    // under the sill a row of blind arches
    { const n = 5, l = w - 4.6, a = l / n, q = a * 0.66; for (let i = 0; i < n; i++) { const L = P.outline(q, y + 0.8, foot - 2.4, q * 0.95, 0, 5).map(([u, v]) => [u + ((i + 0.5) / n - 0.5) * l, v]); F.pane(L, z + 0.015, 'chalk', (u, v) => [u, v], shade(INK.dark, 0.34)); F.draw(L.map(([u, v]) => [u, v, z + 0.05]), PRO.mould(0.28, 0.3), INK.pale, { ends: false }); } F.draw([[-l / 2, y + 0.3, z], [l / 2, y + 0.3, z]], PRO.mould(0.5, 0.6), INK.pale, { joint: 2 }); }
  })); return true;
};
