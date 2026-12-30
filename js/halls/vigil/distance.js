// What lies round the Vigil: Ignace's Candle Tower to the north, ruins adrift on rocks of their own, and the clouds under all of it.
import { closeArea } from '../pack.js';
import { cloud, mist } from '../air.js';
import { boulder } from '../stone.js';
import { islet } from '../ruins.js';

const { sin, cos, PI, round, abs } = Math;
const ADRIFT = [[30, -230, 4, 13, 14], [215, -240, 10, 13, 13], [5, 25, -8, 8, 7], [40, 32, -6, 9, 8], [185, 15, -4, 11, 10], [-120, 50, -6, 10, 10], [160, -62, -3, 8, 8], [62, -200, -2, 11, 12], [176, -232, -4, 10, 11], [-60, 38, -9, 8, 9], [70, -286, 2, 11, 13], [172, -290, 6, 12, 12], [-190, -40, -7, 11, 12], [20, -140, -6, 12, 13]];

export function abyss(c) {
  const x = 120, z = -334, y = -10, k = 2.6, id = 'candle tower rock', { S } = c.area(id);
  S.part('adrift', () => { boulder(S, [x, y - 21, z], [44, 34, 38], 47, [0.27, 0.28, 0.32], { detail: 8 }); });
  c.put('lampTower', x, z, 0.05, k, y); for (const s of [-1, 1]) c.put('lampFlank', x + s * 4.85 * k, z, s < 0 ? PI : 0, k, y); c.far.push([x, z, 50]); closeArea(c, id);
  for (const [i, [u, v, h, w, H]] of ADRIFT.entries()) { const a = 'adrift ' + i, Q = c.plan.thrift(c.area(a).S, a); islet(c, Q, u, h, v, Math.atan2(100 - u, -60 - v) * 0.5, { w, h: H, seed: i + 3, tone: 0.4 }); closeArea(c, a); }
  if (c.w.fit) return; const R = c.R;
  // its own light on its own wax
  for (const [a, h, d, r] of [[0, 24.4, 2.4, 10], [-1, 19.6, 3.4, 11], [1.6, 15.6, 4.6, 13], [-2.4, 12, 6, 14], [3.4, 9.4, 7.4, 14], [-4.4, 8, 8, 13], [0.4, 7, 9, 13], [-6, 4.5, 8, 11], [6, 4.5, 8, 11]]) c.w.halos.push([x + a * k, y + h * k, z + d * k, r, 0xff9a48]);
  mist(c, x, y + 52, z - 24, 110, 110, 0xa86a30, 0.3);
  for (let i = 0; i < 18; i++) { const v = 90 - i * 27; for (const s of [-1, 1]) cloud(c, 60 + s * R(60, 190), R(-22, -12), v + R(-8, 8), R(110, 180), R(30, 46), i % 2 ? 0x7f93b4 : 0x8ba4c0, 0.62); }
  for (const [u, v, w] of [[20, -40, 120], [-40, 30, 130], [60, 20, 90], [10, -70, 120], [90, -70, 60], [150, -70, 70], [40, -150, 110], [205, -150, 120], [70, -225, 90], [170, -225, 90], [120, -290, 170], [30, -300, 150], [215, -300, 150], [-130, 40, 110], [-150, -50, 120], [170, 30, 110]]) { cloud(c, u, -13, v, w, 26, 0x93a9c8, 0.7); mist(c, u, -7, v + 4, w * 0.9, 24, 0x6f88ae, 0.28); }
  void round; void abs; void sin; void cos;
}
