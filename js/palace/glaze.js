// Polished marble exists only on three of the terraces. Cross a bridge
// and its reflection fades before another floor takes the mirror.
import { pbr } from '../gfx.js';
import { propMat } from '../props.js';
import { polish } from '../polish.js';

export const polishedRadius = { gauge: 16.8, board: 8, jury: 16.04 };

export function polished() {
  const { map, normalMap } = propMat();
  return polish(pbr({ map, normalMap, roughness: 0.82 }, 'inlay'), null, 0.347, 0.071);
}

export function reflection(lay) {
  const floors = Object.entries(polishedRadius).map(([role, r]) => ({ centre: lay.byRole[role], r }));
  const mirror = { level: 0, strength: 0 };
  return ({ x, z }) => {
    mirror.strength = 0;
    for (const { centre: floor, r } of floors) {
      const distance = Math.max(Math.abs(x - floor.x), Math.abs(z - floor.z));
      if (distance >= r + 13 - 1e-6) continue;
      const outside = distance - r;
      const t = Math.min(1, (13 - outside) / 10);
      mirror.strength = t * t * (3 - 2 * t);
      mirror.level = floor.y;
      break;
    }
    return mirror;
  };
}
