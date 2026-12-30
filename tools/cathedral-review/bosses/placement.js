// The two approved poses use room-local metres. The level centre and elevation
// come from the same plans the viewer and the exporter use.
import { sea } from '../sea-levels.js';
import { undertow } from './undertow.js';
import { vesper } from './vesper.js';

function place(slug, id, name, make, player, target, views) {
  const level = sea.find(s => s.hash === slug);
  const index = level.rooms.findIndex(r => r.id === id);
  const room = level.rooms[index].name;
  return { level, index, room, name, make, player, target, views };
}

// Azimuth and elevation in degrees, focus point, distance, vertical FOV.
export const placements = {
  undertow: place('warrant', 'silt-basin', 'The Undertow', undertow, [3.25, 0, -10.2], [5, 1.6, -13], {
    front: [-6, 8, [0, 9, -19], 45, 33.5],
    deck: [0, -11, [0, 8, -19], 25, 55],
    side: [49, 28, [0, 7.4, -15], 53, 36],
    orbit: [17, 14, [0, 9, -19], 50, 33.5],
  }),
  vesper: place('citadel', 'quarterdeck', 'Admiral Vesper', vesper, [-2, 0, -12], [0, 1.58, -15.19], {
    front: [-4, 8, [0, 10.1, -22], 51, 33.5],
    deck: [1, -12, [0, 9, -22], 26, 55],
    side: [49, 28, [0, 9, -17], 59, 38],
    orbit: [17, 14, [0, 10.1, -22], 56, 33.5],
  }),
};

// Approximate the steady landscape combat view from game.js with the active
// socket as the camera target. This runs independently of a saved game.
export function cameraPose({ views, player, target }, view) {
  if (view !== 'melee') return views[view];
  const distance = 24 * .78 * 1.14;
  const dz = distance * Math.cos(.68), dy = distance * Math.sin(.68) - .8;
  const look = [player[0] * .47 + target[0] * .53, .8, player[2] * .54 + target[2] * .46];
  return [0, Math.atan2(dy, dz) * 180 / Math.PI, look, Math.hypot(dy, dz), 43];
}
