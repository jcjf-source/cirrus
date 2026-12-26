// Local coordinates in metres, relative to the centre of the court. The
// model sockets can take painted replacements without changing hit tests.
const { PI, sin, cos } = Math;
const shelf = ['pascal', 'doves', 'guest', 'parasol', 'aurelienne'];
const orchards = ['widow', 'pippin', 'gleaner', 'banquet', 'stag'];
export function venue(v) {
  if (v.first) return 'aurelienne';
  if (shelf.includes(v.boss) || orchards.includes(v.boss)) return v.boss;
  return !v.boss && ['shelf', 'orchards'].includes(v.realm) ? v.realm : null;
}

export const tableWidth = 6.2;
export const trellisYaw = 0.54;
export const trellisHalf = (r) => Math.min(7.4, r * 0.52);
export const windfallRadius = (r) => Math.min(7.6, r * 0.49);
export const seedRadius = (r) => Math.min(7.3, r * 0.45);

export function courtLayout(id, radius, roads = []) {
  if (!id) return null;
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
    case 'stag':
      pair('tree', 1.15, 1.24);
      pair('tree', 0.82, 1.1);
      pair('tree', 0.5, 0.82);
      rim('antlers', 0);
      break;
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
  return { id, radius, orchard, anchors };
}
