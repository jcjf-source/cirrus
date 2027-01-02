// The Breakwater. A timber cradle under the great oyster and the
// remains of the curved boardwalk on the east side of the court.
import { WORKS } from './made.js';
import { at, polar, rad } from '../../cathedral/blocks.js';
import { pick } from './bench.js';
import { B, F, St, W, curve, lantern, place, shade } from './parts.js';

function cradle(k, p) {
  const P = place(k, p, 0), q = (u, v) => at(p, 0, u, v);
  // The clipped rear corners clear the last step and the coral approach.
  const bed = [[-6.36,-2.46],[6.36,-2.46],[7.8,.18],[7.8,1.4],
    [6.5,2.42],[-6.5,2.42],[-7.8,1.4],[-7.8,.18]].map(([u, v]) => q(u, v));
  // The room scales the whole shell about a hinge behind its centre.
  // The feet of the finished cradle are wider than the planning box.
  // Use the very same clipped polygon, transformed to the shore.
  k.stop(bed.map(([x,z])=>{
    const [u,,v] = k.moved([x,0,z]);
    return [u,v];
  }));
  k.slab(bed, -.08, .42, St('wall'));
  for (const z of [-1.63, -.45, .73, 1.91])
    k.box(q(0, z), z < -1 ? 12.6 : 13.29, 1.14, .34, .19, W('timber'));
  k.box(q(0, -1.64), 12.1, .38, 2.62, .36, W('timber'));
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.85;
    k.box(q(x, 0), .47, 4.86, .5, .26, W('oak'));
    k.beam([P(x, .62, -2.19), P(i * 2.55, 2.84, -1.65)], .42, .45, W('timber'));
    k.box(q(x, -2.14), .58, .53, .52, .32, F('iron'));
    k.spindle(P(x, .69, -2.3), P(x, .69, -2.46), [[.08, 0], [.08, .78], [0, 1]], B('aged'));
  }
  for (const s of [-1, 1]) {
    // The bracket wraps around the shell edge. Its lamp hangs clear of
    // the lip, leaving the inner surface and its pink-green bands exposed.
    const rail = [P(5.1*s, 2.79, -1.65), P(6.36*s, 4.67, -1.36),
      P(7.67*s, 4.8, -1.28), P(7.67*s, 4.8, .53)];
    k.tube(curve(rail, 6), .092, F('iron'), {n: 8});
    k.tube([P(7.67*s, 4.8, .53), P(7.67*s, 4.44, .53)], .033, B('aged'));
    lantern(k, P(7.67*s, 3.31, .53), 1, {strength: .65, halo: .69});
  }
}

// The oak replaces just the third tread. Both rails and every fastener
// follow the radius of the stone below it. The openings stay as drawn.
function crescent(k, o, lo, hi, h) {
  const start = lo + 2.6, end = hi - 2.6, n = Math.ceil((end - start) / 1.08);
  const angle = i => start + (end - start) * i / n;
  for (const r of [30.71, 31.85]) k.ring(o, r + .11, .22, h * .64, .21, W('tar'), start, end, n);
  for (let i = 0; i < n; i++) {
    const t = angle(i + .5), r = pick(i, hi);
    const inner = 30.3 + .11 * r, outer = 32.22 + .27 * pick(lo, i);
    const plank = [polar(o, inner, angle(i) + .024), polar(o, outer, angle(i) + .024),
      polar(o, outer, angle(i + 1) - .024), polar(o, inner, angle(i + 1) - .024)];
    const top = h + .078 + .03 * r;
    k.slab(plank, h * .64 + .208, top - h * .64 - .208, shade(W('oak'), .53 + .47 * r));
    for (const d of [30.71, 31.85]) {
      k.lathe(polar(o, d, t), top - .01, [[.048, 0], [.05, .029], [0, .048]], F('black'), {n: 6});
    }
  }
  for (const f of [.14, .5, .86]) {
    const t = angle(f * n), p = polar(o, 32.09, t), a = rad(t), P = place(k, p, a);
    const high = f === .5, top = h + (high ? 3.84 : .69);
    k.box(p, .38, .41, -.5, top + .5, W('timber'), a);
    for (const y of [h + .17, top - .22]) k.box(p, .42, .45, y, .12, F('rust'), a);
    if (!high) continue;
    k.box(at(p, a, 0, .46), .24, 1.65, top - .49, .21, W('oak'), a);
    k.beam([P(0, top - 1.13, .11), P(0, top - .48, .62)], .12, .15, W('timber'));
    k.tube([P(0, top - .44, 1.04), P(0, top - .76, 1.04)], .034, F('black'));
    lantern(k, P(0, top - 1.9, 1.04), 1, {strength: .48, halo: .62});
  }
}

Object.assign(WORKS, { cradle, crescent });
