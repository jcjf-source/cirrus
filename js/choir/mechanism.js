// The exposed movements of the organ. Pinions have a bore, a stepped
// boss and open spokes; the axle goes all the way through both cheeks.
import { TAU, cyl, tor, box } from '../gfx.js';
import { Kit, lathe } from '../props.js';
import { put } from '../terrace_parts.js';
import { BOTH, BRASS, GOLD, LEAD, rod } from './stone.js';

const { PI, sin, cos, hypot } = Math;
export function gear(K, x, y, z, r, teeth, colour = BRASS, tooth = 0.116 * r) {
  const band = points =>
    K.add(
      lathe(
        points.map(([u, v]) => [r * u, r * v]),
        teeth
      ),
      colour,
      { p: [x, y, z], r: [PI / 2, 0, 0], tex: ['worn'] }
    );
  band([
    [0.72, -0.09],
    [0.89, -0.09],
    [0.92, -0.06],
    [0.92, 0.06],
    [0.89, 0.09],
    [0.72, 0.09],
    [0.72, -0.09],
  ]);
  band([
    [0.11, -0.16],
    [0.23, -0.16],
    [0.29, -0.08],
    [0.29, 0.08],
    [0.23, 0.16],
    [0.11, 0.16],
    [0.11, -0.16],
  ]);
  for (let i = 0; i < teeth; i++) {
    const a = (i * TAU) / teeth;
    K.add(box((2.55 * r) / teeth, tooth, 0.138 * r), colour, {
      p: [x + (0.909 * r + tooth * 0.5) * sin(a), y + (0.909 * r + tooth * 0.5) * cos(a), z],
      r: [0, 0, -a],
    });
    if (i % 4 !== 0) continue;
    const p = (u, v) => [x + u * r * sin(a), y + u * r * cos(a), z + v * r];
    rod(K, p(0.19, 0), p(0.85, 0), 0.081 * r, colour, 0.05 * r);
    K.add(cyl(0.039 * r, 0.039 * r, 0.21 * r, 6), GOLD, { p: p(0.792, 0), r: [PI / 2, 0, 0] });
  }
  for (const s of BOTH) K.add(tor(0.865 * r, 0.018 * r, teeth), GOLD, { p: [x, y, z + s * 0.093 * r] });
}

// Lift the moving piece out of the static batch. Cull and dispose it
// with the rest of the world. Reduced motion keeps the last known pose.
export function rotor(c, x, y, z, yaw, axis, angle, carve) {
  const K = new Kit();
  carve(K);
  const m = put(c.w, K, x, y, z, yaw, false);
  m.receiveShadow = true;
  c.w.anim.push((time, steady) => {
    if (!steady) {
      m.rotation.set(0, yaw, 0);
      m.rotation[axis] = angle(time);
      m.rotation.order = 'YXZ';
    }
  });
}

// A short chain uses real opposed links. On long runs the hanging cable
// takes the same catenary, with rings only at the two anchor points.
export function chain(k, a, b, sag = 0.48, thickness = 0.055) {
  const length = hypot(...a.map((x, i) => x - b[i])),
    links = Math.max(2, Math.ceil(length / (thickness * 4.3)));
  let previous = a;
  for (let i = 0; i < links; i++) {
    const t = (i + 1) / links,
      p = a.map((x, j) => x + (b[j] - x) * t);
    p[1] -= 4 * sag * t * (1 - t);
    rod(k, previous, p, thickness, LEAD, thickness, 4);
    if (i % 3 === 0 || i === links - 1) k.add(tor(thickness * 1.47, thickness * 0.51, 7), BRASS, { p, r: [((i % 2) * PI) / 2, 0, 0] });
    previous = p;
  }
}
