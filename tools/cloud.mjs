// A heap of cumulus: broad flat foot, cauliflower top. World scatters it about at many sizes.
import { sculpt, sphere, ell } from './sculpt.mjs';
let s = 7;
const R = (a, b) => ((s = (s * 16807) % 2147483647), a + ((s % 10000) / 10000) * (b - a));
const heap = (n, w, d, h, peak) => {
  const P = [ell(w, 0.32, d, { color: 0xffffff })];
  for (let i = 0; i < n; i++) {
    const x = R(-1, 1) * w * 0.85,
      z = R(-1, 1) * d * 0.75,
      f = Math.max(0, 1 - Math.hypot((x - peak) / w, z / d) * 1.05),
      r = 0.2 + f * R(0.22, 0.42);
    P.push(sphere(r, { p: [x, 0.05 + f * h * R(0.45, 1), z], color: 0xffffff, k: 0.07 }));
  }
  return [{ cell: 0.04, span: 2.4, tris: 620, ao: 0.5, reach: 0.02, prims: P }];
};
sculpt('cloud', { heap: heap(34, 1.45, 0.85, 0.95, -0.25) });
