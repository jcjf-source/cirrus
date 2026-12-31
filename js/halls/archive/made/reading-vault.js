// Overhead work of the two reading levels: the ribs of the nave. None of it throws a shadow, the floor under it is fought on.
import { at, sides, E } from '../craft.js';
import { hanging } from '../hall.js';
import { KIT } from './kit.js';
import { apart, m, STONE, PALE, STEEL, OLD } from './reading-tools.js';

const { sin, cos, PI, sqrt } = Math, Z = 74, SPAN = 26.46, SPRING = 12.3, RISE = 16.48, LAST = 107, DIM = m('stone', 'dark');
const arch = (t, r) => [(SPAN + r) * sin(t), SPRING + (RISE + r) * cos(t)];
export function vault(k, x) {
  for (const s of sides) KIT.pier(k, at([x, Z], E, s * SPAN), E, SPRING, 2.29, 2.11);
  for (const s of sides) hanging(k, at([x, Z], E, s * 19.55), E, SPRING + 4.9, 3.4, 7.6, 'struck', 0.9);
  if (x === LAST) apart(k, 'vault', () => { for (const X of [85, 96, LAST]) arched(k, [X, Z]); }, { shadow: false }); // all three in one set of meshes
}
function arched(k, p) {
    const n = 36, T = (i) => (i / n - 0.5) * PI; for (let i = 0; i < n; i++) { const [t, u] = [T(i), T(i + 1)], f = 0.86 + 0.26 * ((i * 7) % 5) / 4, w = (r, v, d, c) => k.section(p, E, [arch(t, r), arch(t, v), arch(u, v), arch(u, r)], d, c); w(-0.72, 0.98, 1.3, m('stone', 'stone', f)); w(-1.02, -0.72, 0.62, m('stone', 'pale', 0.9 * f)); w(-0.5, -0.24, 1.62, m('stone', 'pale', 0.8 * f)); w(0.7, 1.0, 1.76, DIM); }
    k.section(p, E, [[-1, SPRING + RISE + 1.2], [1, SPRING + RISE + 1.2], [0.6, SPRING + RISE - 1.6], [-0.6, SPRING + RISE - 1.6]], 2.1, PALE); // the keystone
    for (const s of sides) { const q = at(p, E, s * SPAN); k.box(q, 2.6, 2.4, SPRING - 0.3, 0.5, PALE, E); }
    const y = SPRING + 4.9, half = SPAN * sqrt(1 - (4.9 / RISE) ** 2) - 0.6; KIT.truss(k, p, E, half * 2, y, 1.15); for (const s of sides) for (const u of [0.36, 0.72]) { const v = u * half, [X, z] = at(p, E, s * v); k.tube([[X, k.y + y + 1.1, z], [X, k.y + SPRING + RISE * sqrt(1 - (v / SPAN) ** 2) - 0.6, z]], 0.06, STEEL, { n: 6 }); }
}
// purlins from rib to rib: they make one roof of three arches
export function purlins(k, X) { apart(k, 'purlins', () => { for (const t of [-0.98, -0.62, -0.3, 0, 0.3, 0.62, 0.98]) { const [u, y] = arch(t, 0.3), z = Z - u; for (let i = 1; i < X.length; i++) k.bar3([X[i - 1], k.y + y, z], [X[i], k.y + y, z], 0.42, 0.5, m('walnut', 'umber')); if (Math.abs(t) < 0.9) for (const x of X) k.box([x, z], 2.2, 0.7, y - 0.42, 0.14, OLD, 0); } }, { shadow: false }); }
