// What lies round the Spindle: the Candle Tower to the north, and the clouds that every tower, wheel and aqueduct of the far city stands in.
import { closeArea } from '../pack.js';
import { cloud, mist } from '../air.js';
import { boulder } from '../stone.js';
import { model } from '../vigil/distance.js';

const TOWER = { x: 30, y: -24, z: -222, k: 2.5 };
export function abyss(c) {
  const { x, y, z, k } = TOWER, id = 'candle tower rock', { S } = c.area(id); S.part('adrift', () => { boulder(S, [x, y - 7, z], [36, 25, 30], 47, [0.27, 0.28, 0.32], { detail: 9 }); for (const s of [-1, 1]) boulder(S, [x + s * 24, y - 6, z + 1], [21, 19, 18], 51 + s, [0.25, 0.26, 0.3], { detail: 7 }); });
  model(c, 'lampTower', x, y, z, 0, k, 11); for (const s of [-1, 1]) model(c, 'lampFlank', x + s * 4.85 * k, y, z, s < 0 ? Math.PI : 0, k, 9); c.far.push([x, z, 46]); closeArea(c, id);
  for (const [h, d, r] of [[24, -2, 26], [12, -3, 46]]) c.w.halos.push([x, y + h * k, z + d * k, r, 0x5e3216]);
  if (c.w.fit) return; const R = c.R;
  // sheets of cloud under the level, then banks round it, thicker to the north
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 60 + 34 * Math.sqrt(i); cloud(c, Math.sin(a) * r * 1.1, R(-24, -15), -20 + Math.cos(a) * r, R(110, 170), R(28, 42), i % 2 ? 0x6f86ab : 0x7d97bd, 0.6); }
  for (const [u, v, w] of [[-110, 110, 100], [-70, 20, 90], [55, 45, 80], [-55, -110, 100], [45, -100, 100], [120, -20, 100], [150, 60, 110], [-20, 90, 110], [-30, -190, 150], [90, -200, 150], [-130, -170, 140], [200, -110, 120]]) { cloud(c, u, -14, v, w, 25, 0x86a0c4, 0.68); mist(c, u, -8, v + 4, w * 0.9, 24, 0x617aa3, 0.28); }
  mist(c, x, y + 44, z - 20, 90, 90, 0x8a5426, 0.2);
}
