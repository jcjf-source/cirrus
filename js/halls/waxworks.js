// Waxworks, the second level of the Thousand Lamps. The editor owns all floors,
// changes of level, doorways and workshop footprints. Coordinates are in metres.
import { closeArea } from './pack.js';
import { perimeter, crossing, nave, recess, canopy } from './waxworks/structure.js';
import { equipment, stores } from './waxworks/workshop.js';
import { forge } from './waxworks/forge.js';
import { altar } from './waxworks/lights.js';
import { CREAM } from './waxworks/molten.js';
import { surface } from './waxworks/paving.js';
import { dressRoad } from './waxworks/passages.js';
import { stock } from './waxworks/stock.js';
import { dividers } from './waxworks/dividers.js';
import { watchtower } from './waxworks/outlook.js';
export { horizon as beyond } from './waxworks/outlook.js';

export const look = {
  'tallow-loft': 'cool', 'receiving-hearth': 'dim', 'rendering-kilns': 'dim',
  'uncounted-moulds': 'cool', 'dipping-arcade': 'cool', 'cooling-terrace': 'pale',
  'sluice-crossing': 'dim', 'wick-store': 'dim', 'crane-perch': 'cool',
  'casting-hall': 'dim', 'mid-landing': 'dim', 'east-gallery': 'cool',
  'first-lights': 'pale', 'taper-threshold': 'cool',
};

// Keep the start in the loft. The painting can also be visited with &at=10&look.
export function view(lay) {
  const hall = lay.at('casting-hall');
  hall.enter = [-15.55, 23];
  lay.at('receiving-hearth').enter = [0,3.45]; // Dry flags beside the molten channel.
  lay.at('rendering-kilns').enter = [8,10]; // beside the chimney stack
  lay.at('uncounted-moulds').enter = [2.56,3.32];
  lay.at('dipping-arcade').enter = [0,-2];
  lay.at('crane-perch').enter = [-6.43,-8.282];
  lay.at('wick-store').enter = [0,6];
  lay.at('first-lights').enter = [0,8.8];
  for (const [id, yaw, pitch, radius] of [
    ['tallow-loft', 0.28, 0.35, 17], ['receiving-hearth', 0.72, 0.38, 27],
    ['rendering-kilns', 1.481, 0.139, 18.71], ['uncounted-moulds', 0.883, 0.372, 10.87],
    ['dipping-arcade', -0.26, 0.116, 16.48], ['cooling-terrace', 0.32, 0.38, 19],
    ['sluice-crossing', 0.22, 0.5, 32], ['wick-store', 0.167, 0.094, 13.112],
    ['crane-perch', 0.411, 0.232, 13.76], ['mid-landing', 0, 0.24, 19],
    ['west-gallery', -2.43, 0.34, 14], ['east-gallery', -2.431, 0.281, 14],
    ['first-lights', -3.017, 0.241, 32.295], ['taper-threshold', 0.52, 0.25, 12],
  ]) lay.at(id).focus = { yaw, pitch, radius };
  // In portrait keep a kiln, a dipping bay or a spool rack in sight
  // when the full span of the workshop no longer fits on screen.
  for (const [id, yaw, pitch, radius] of [
    ['receiving-hearth', 1.709, 0.165, 15], ['rendering-kilns', 0.846, 0.138, 15],
    ['dipping-arcade', 0.757, 0.124, 13], ['wick-store', -0.627, 0.168, 12],
  ]) lay.at(id).focus.narrow = { yaw, pitch, radius };
  return { room: lay.P.indexOf(hall), pitch: 0.32, radius: 27, aperture: 1.496, outerClouds: true, tone: { expo: 1.1 },
    narrow: { yaw: 0.393, pitch: 0.157, radius: 15 },
    shot: { yaw: 0.222, eye: { x: -20.5, y: 10.86, z: -291.5 }, fov: 57, shift: 0.15 } };
}

export function room(c, p) {
  c.base = p.y; c.honey = CREAM;
  const { S, X } = c.area(p.id);
  const M = forge(c, S, p.id);
  perimeter(c, p, S, X, M);
  surface(c, p, S, M);
  if (p.id === 'casting-hall') nave(c, p, M);
  if (p.id === 'dipping-arcade') watchtower(c);
  if (p.id === 'rendering-kilns' || p.id === 'wick-store') canopy(c,p,S);
  if (p.id === 'mid-landing') {
    recess(c, p, S);
    altar(c, p, S, X, M);
  }
  for (const q of c.lay.plan.items) if (q.type === 'zone' && q.parent === p.id) equipment(c, p, S, X, M, q);
  stores(c, p, S, X, M);
  stock(c,p,S,X,M);
  M.flush();
  closeArea(c,p.id);
  dividers(c,p);
  closeArea(c,'foot ' + p.id);
  if (p.id === 'casting-hall') {
    for (const id of ['foundry walls','foundry vault','foundry pendants']) closeArea(c,id);
  }
}

export function road(c, b) {
  const edges = crossing(c,b);
  dressRoad(c,b,edges);
  closeArea(c,b.id);
}
