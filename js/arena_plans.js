// Local coordinates in metres, relative to the centre of the court. The
// model sockets can take painted replacements without changing hit tests.
import { COURTS } from './roster.js';
import { nightCourt } from './night_plans.js';

const { PI, sin, cos } = Math;
const { orchards } = COURTS;
const painted = ['shelf', 'orchards', 'lamps', 'stair'];
export function venue(v) {
  if (v.first) return 'aurelienne';
  if (v.boss) return painted.some(id => COURTS[id].includes(v.boss)) ? v.boss : null;
  return painted.includes(v.realm) ? v.realm : null;
}

// Trials and later realms can borrow a palette without borrowing the models.
export function sceneryRealm(place) {
  return painted.find(id => place === id || COURTS[id].includes(place)) ?? null;
}

export const tableWidth = 6.2;
export const trellisYaw = 0.54;
export const trellisHalf = (r) => Math.min(7.4, r * 0.52);
export const windfallRadius = (r) => Math.min(7.6, r * 0.49);
export const seedRadius = (r) => Math.min(7.3, r * 0.45);

// The raised walk is outside the fighting circle. Angles run from the
// middle of the back wall towards the camera. Leave the front open.
const pair = (kind, a, scale = 1) => [[kind, -a, scale], [kind, a, scale]];
const walk = {
  shelf:     [['arch', 0], ...pair('arch', 0.21), ...pair('cherry', 0.72, 0.84), ...pair('fire', 1.08)],
  pascal:    [['arch', 0, 1.25], ...pair('fire', 0.29), ...pair('arch', 0.58), ...pair('cherry', 1, 0.87)],
  doves:     [['arch', 0], ...pair('tower', 0.22), ...pair('tower', 0.68, 0.84), ...pair('tower', 1.1, 0.94)],
  parasol:   [['cherry', 0, 0.87], ...pair('pavilion', 0.61), ...pair('cherry', 1.09, 0.76)],
  guest:     [['arch', 0, 1.28], ...pair('cherry', 0.54, 0.79), ...pair('arch', 1.02, 0.83)],
  aurelienne: [],
  orchards:  [['bower', 0], ...pair('cherry', 0.61), ...pair('bower', 1.04, 0.78)],
  widow:     [['cherry', 0, 1.15], ...pair('bower', 0.45, 1.13), ...pair('bower', 1.04, 1.13)],
  pippin:    [['cherry', 0, 1.29], ...pair('fire', 0.32), ...pair('cherry', 0.74, 0.84), ...pair('bower', 1.09, 0.74)],
  gleaner:   [['bower', 0, 1.08], ...pair('bower', 0.34, 0.94), ...pair('cherry', 0.83, 0.92)],
  banquet:   [['arch', 0, 1.4], ...pair('bower', 0.49), ...pair('bower', 0.81), ...pair('bower', 1.13)],
  stag:      [['cherry', 0, 1.56], ...pair('fire', 0.32), ...pair('bower', 0.64), ...pair('cherry', 1.05, 1.08)],
};

function gallery(id, roads) {
  const places = [];
  for (const [kind, a, scale = 1] of walk[id]) {
    const x = 21.85 * sin(a), z = -21.85 * cos(a);
    if (roads.some(([dx, dz]) => dx * x + dz * z > 0 && Math.abs(dx * z - dz * x) < 6.5)) continue;
    places.push({ kind, x, z, yaw: -a, scale });
  }
  return places;
}

export function courtLayout(id, radius, roads = []) {
  if (!id) return null;
  const realm = sceneryRealm(id);
  if (realm === 'lamps' || realm === 'stair') return nightCourt(realm, id, radius, roads);
  const anchors = [], orchard = orchards.includes(id) || id === 'orchards';
  const add = (kind, x, z, yaw, scale = 1) => {
    // Tall pieces stay behind the players. Neither the bridge nor the
    // boarding point on the east side may disappear inside a prop.
    if (z > 6 && kind !== 'landing') return;
    if (roads.some(([dx, dz]) => dx * x + dz * z > 0 && Math.abs(dx * z - dz * x) < 4.5)) return;
    if (x > 0 && Math.abs(z - 1.1) < 4.8) return;
    anchors.push({ kind, x, z, yaw, scale });
  };
  const rim = (kind, a, scale = 1, d = 0.8) =>
    add(kind, (radius + d) * sin(a), -(radius + d) * cos(a), -a, scale);
  const pair = (kind, a, scale, d) => { rim(kind, -a, scale, d); rim(kind, a, scale, d); };
  switch (id) {
    case 'pascal':
      for (let i = 0; i < 12; i++) rim('landing', i * PI / 6, 1, 0.12);
      pair('standard', 0.29, 1.3);
      break;
    case 'doves':
      for (let i = 0; i < 8; i++) rim('perch', (i - 3.5) * 0.33, 1 + 0.14 * (i % 2));
      break;
    case 'parasol':
      pair('screen', 0.84);
      pair('screen', 1.18);
      rim('orrery', 0, 1.2);
      break;
    case 'guest':
      pair('cascade', 1.12);
      pair('cascade', 0.42, 0.74);
      rim('gate', 0);
      break;
    case 'aurelienne':
      pair('standard', 0.69);
      pair('standard', 1.15, 1.22);
      pair('flame', 0.33);
      rim('gate', 0, 1.2);
      break;
    case 'widow':
      pair('arbour', PI / 2 - trellisYaw);
      pair('tree', 0.66);
      pair('arbour', 0.23, 0.87);
      break;
    case 'pippin':
      rim('tree', 0, 1.42);
      for (const a of [0.4, 0.76, 1.1]) pair('seed', a, a < 0.7 ? 1.1 : 0.76);
      pair('tree', 1.3, 0.78);
      break;
    case 'gleaner':
      pair('tree', 0.25, 0.88);
      pair('tree', 1.16);
      for (const a of [0, -0.68, 0.68]) rim('basket', a);
      break;
    case 'banquet':
      for (const a of [-1.08, -0.72, -0.36, 0, 0.36, 0.72, 1.08]) rim('table', a);
      pair('tree', 1.38, 0.75);
      break;
    case 'stag': {
      // Keep the antlers out from under the boss bar. Mirror the grove if
      // the approach bridge occupies the far right of the court.
      const side = roads.some(([dx, dz]) => dx > 0 && dz < 0) ? -1 : 1;
      pair('tree', 1.22, 1.24);
      pair('tree', 0.94, 1.1);
      rim('tree', -side * 0.5, 0.82);
      rim('tree', 0, 0.82);
      rim('antlers', side * 0.5, 1, 1.35);
      break;
    }
    case 'orchards':
      pair('tree', 0.49);
      pair('arbour', 0.88);
      pair('tree', 1.19, 0.9);
      break;
    case 'shelf':
      pair('standard', 0.75);
      rim('cascade', 0, 0.86);
      break;
    default: return null;
  }
  return { id, radius, orchard, anchors, gallery: gallery(id, roads) };
}
