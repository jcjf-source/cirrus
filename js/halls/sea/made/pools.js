// A mineral lip on the walkable salt pools. Sample the same noise as
// the shallow water in sea_water.js. The little moving wave can then
// wash up to a broken edge, even on an oblique or very narrow pool.
import { EVEN } from '../../../fxkit.js';
import { at } from '../../cathedral/blocks.js';
import { pick } from './bench.js';
import { Ch, shade } from './parts.js';
import { saltPlate } from './strew.js';

const { sin, cos, floor, round, min, max, PI } = Math;

// Base mip of the repeating, bilinearly filtered tide texture.
function noise(u, v, channel = 0) {
  const {data, width, height} = EVEN.value.image;
  const x = (u - floor(u)) * width - .5, y = (v - floor(v)) * height - .5;
  const a = floor(x), b = floor(y), s = x - a, t = y - b;
  const sample = (i,j) => data[4 * ((j + height) % height * width + (i + width) % width) + channel];
  return ((1-t)*((1-s)*sample(a,b) + s*sample(a+1,b)) +
    t*((1-s)*sample(a,b+1) + s*sample(a+1,b+1))) / 255;
}

function rimDistance(x,z) {
  return .58 - .51*(noise(x*.069,z*.069)-.5) - .19*(noise(x*.069,z*.069,2)-.5)
    + .034*(noise(x*.304,z*.304)-.5) - .34*(noise(x*.11+.4,z*.11+.4)-.5);
}

export function saltPool(k, x, z, rx, rz, a, y) {
  if (!k.c.sea?.pool) return;
  k.c.sea.pool(x, z, rx, rz, a, y);
  if (!k.part.outline) return;

  const centre = [x,z], seed = x + 7*z, n = max(16,round(5.9*(rx+rz)));
  const along = (t,r) => at(centre,-a,rx*cos(t)*r,rz*sin(t)*r);
  const edge = Array.from({length:n}, (_,i) => {
    const t = (i + .38*pick(seed,i)) * 2 * PI / n;
    // Ignore very small islands of foam. Find the shore of the body
    // of water, then smooth the very finest ridges along the face.
    let lo=.25, hi=.92;
    for (let j=0;j<6;j++) {
      const r=(lo+hi)*.5;
      if (r < rimDistance(...along(t,r))) lo=r;
      else hi=r;
    }
    return {t, r:(lo+hi)/2, width:.105+.13*pick(i,seed,3)};
  });
  const margin = edge.map(({r},i) => .58*r+.21*(edge[(i+n-1)%n].r+edge[(i+1)%n].r));
  for (let i=0;i<n;i++) {
    if (pick(i, seed, 9) < .18) continue;
    const next = (i+1)%n, h = y + .041 + .085*pick(i,seed);
    const corners = (j,delta) => {
      const {t,width} = edge[j], u = t + delta;
      const v = min(.91,margin[j]+width);
      return [along(u,margin[j]-.017),along(u,v)];
    };
    const [a0,a1] = corners(i, .035/n), [b0,b1] = corners(next, -.035/n);
    const face = [a0,a1,b1,b0];
    // The dark vertical break is visible above the water. The outside
    // of each plate tapers into a nearly flush sheet of salt.
    const high = [h, k.y+.027, k.y+.023, h-.013];
    saltPlate(k, face.map(p => k.v(p,-.13)), face.map(([X,Z],j) => [X,high[j],Z]),
      shade(Ch(i%4 ? 'pale' : 'sand'), .58+.42*pick(i,z,5)), { b: .012 });
  }
}
