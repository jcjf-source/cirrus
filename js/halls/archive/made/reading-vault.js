// Overhead work of the two reading levels: the ribs of the nave. None of it throws a shadow, the floor under it is fought on.
import { at, sides, E } from '../craft.js';
import { hanging } from '../hall.js';
import { KIT } from './kit.js';
import { aloft, plain, m, PALE, STEEL } from './reading-tools.js';
import { shell } from './reading-gallery.js';

const { sin, cos, PI, sqrt, abs } = Math, Z = 74, SPAN = 26.46, SPRING = 12.3, RISE = 16.48, DIM = m('stone', 'dark');
const arch = (t, r) => [(SPAN + r) * sin(t), SPRING + (RISE + r) * cos(t)];
export function vault(k, x) {
  for (const s of sides) KIT.pier(plain(k), at([x, Z], E, s * SPAN), E, SPRING, 2.29, 2.11);
  aloft(k, () => { for (const s of sides) hanging(k, at([x, Z], E, s * 19.55), E, SPRING + 4.9, 3.4, 7.6, 'struck', 0.9); });
}
function arched(k, p) {
  const n = 24, T = (i) => (i / n - 0.5) * PI; for (let i = 0; i < n; i++) { const [t, u] = [T(i), T(i + 1)], f = 0.86 + 0.26 * ((i * 7) % 5) / 4, w = (r, v, d, c) => k.section(p, E, [arch(t, r), arch(t, v), arch(u, v), arch(u, r)], d, c); w(-0.72, 0.98, 1.3, m('stone', 'stone', f)); w(-1.02, -0.72, 0.62, m('stone', 'pale', 0.9 * f)); w(-0.5, -0.24, 1.62, m('stone', 'pale', 0.8 * f)); w(0.7, 1.0, 1.76, DIM); }
  k.section(p, E, [[-1, SPRING + RISE + 1.2], [1, SPRING + RISE + 1.2], [0.6, SPRING + RISE - 1.6], [-0.6, SPRING + RISE - 1.6]], 2.1, PALE); // the keystone
  for (const s of sides) { const q = at(p, E, s * SPAN); k.box(q, 2.6, 2.4, SPRING - 0.3, 0.5, PALE, E); }
  const y = SPRING + 4.9, half = SPAN * sqrt(1 - (4.9 / RISE) ** 2) - 0.6; KIT.truss(k, p, E, half * 2, y, 1.15); for (const s of sides) for (const u of [0.36, 0.72]) { const v = u * half, [X, z] = at(p, E, s * v); k.tube([[X, k.y + y + 1.1, z], [X, k.y + SPRING + RISE * sqrt(1 - (v / SPAN) ** 2) - 0.6, z]], 0.06, STEEL, { n: 6 }); }
}
// the arches, the purlins that make one roof of them and the beams between their piers, in one set of meshes
export function roof(k, X) {
  const far = plain(k); aloft(far, () => {
    for (const x of X) arched(far, [x, Z]); KIT.truss(far, [96, Z - SPAN], 0, 23.81, 12.3); /* the one in the south would lie across the picture of the play camera */
    shell(far, arch, Z, [66, 75, ...X, 118, 128.5, 138]);
  });
}
