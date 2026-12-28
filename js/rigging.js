import { T, box, cyl, lerp } from './gfx.js';
import { between } from './terrace_parts.js';

const { PI, hypot } = Math;
const tar = [0x251f20, 0x52463e], oak = [0x513f33, 0x9c805e];
const length = (a, b) => hypot(...b.map((v, i) => v - a[i]));
export function spar(K, a, b, r, colour = oak, tip = r, n = 7) {
  between(K, cyl(tip, r, length(a, b), n), colour, a, b, { tex: ['plank'] });
}
export function timber(K, a, b, width, depth, colour = oak) {
  between(K, box(width, length(a, b), depth), colour, a, b, { tex: ['plank'] });
}

export function hawser(K, a, b, sag = 0.35, r = 0.04, colour = tar, count = 7) {
  let prev = a;
  for (let i = 1; i <= count; i++) {
    const t = i / count, p = a.map((v, j) => lerp(v, b[j], t));
    p[1] -= 4 * sag * t * (1 - t);
    spar(K, prev, p, r, colour, r, 4);
    prev = p;
  }
}

export function chain(K, a, b, sag, gauge = 0.097) {
  const n = Math.max(2, Math.round((length(a, b) + sag * 0.72) / (gauge * 5.9)));
  const p = t => a.map((v, j) => lerp(v, b[j], t) - (j === 1 ? 4 * sag * t * (1 - t) : 0));
  const y = new T.Vector3(1, 0, 0), d = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const u = p(i / n), v = p((i + 1) / n);
    d.set(...v.map((a, j) => a - u[j])).normalize();
    const link = new T.TorusGeometry(gauge * 2.13, gauge, 4, 9);
    link.scale(1.88, 1, 1);
    link.rotateX((i % 2) * PI * 0.5 + 0.22);
    link.applyQuaternion(new T.Quaternion().setFromUnitVectors(y, d));
    K.add(link, [0x211e21, 0x6a6054], { p: p((i + 0.5) / n) });
  }
}
