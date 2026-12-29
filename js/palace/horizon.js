// Cold, broken ranges outside the openwork. The ridges stay in world
// space, so a merlon and a summit separate as you pass an arch.
import { T, rng } from '../gfx.js';
import { hero } from '../props.js';
import { shafts } from '../sky.js';
import { pass, mountainStone } from './pass.js';
import { city } from './skyline.js';

export function horizon(s) {
  const R = rng(871),
    { w } = s;
  s.rock = mountainStone(w);
  pass(w, false, s.rock);
  pass(w, true, s.rock);
  city(s, R);
  // Beams enter on the same diagonal as the late sun.
  const light = [];
  for (const p of w.lay.P) {
    if (!p.main && !['nave', 'entry', 'sentries'].includes(p.role)) continue;
    for (let j = 0; j < 4; j++) {
      const x = p.x + R(-14, 8),
        z = p.z + R(-12, 14);
      light.push([x, -2.69 + p.y, z, R(1.44, 4.5), x - 14.27, p.y + 15, z - 8.1, R(0.086, 0.265)]);
    }
  }
  w.g.add(shafts(light, new T.Color(0xffedc5), w.time, hero));
}
