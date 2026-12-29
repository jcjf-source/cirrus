// A landing must read from below as well as from the stairhead. The
// courses share the actual corners of the floor, including the tiny
// oblique cuts on the viaduct. There are no open seams beneath a door.
import { T, cyl } from '../gfx.js';
import { BOTH, INK, SLATE, LEAD, PALE, GOLD, BRASS, rod, rib, stone } from './stone.js';
import { strip } from './carving.js';
import { courtVault } from './court-vaults.js';

const { PI, min, max } = Math;
const exposed = new Set(['near', 'far', 'pages', 'spine']);
const massive = new Set(['foot', 'stalls', 'choir', 'evensongLoft', 'precentorLoft', 'belfryLoft']);

export function arcade(p) {
  if (exposed.has(p.role)) return 'open';
  if (p.boss || massive.has(p.role)) return 'vault';
  return 'brace';
}

// A single solid cap, even on the narrow, diagonally cut passage.
function underside(k, loop, colour) {
  const pos = loop.slice(0, -1).flat(),
    ix = [];
  for (let i = 2; i < pos.length / 3; i++) ix.push(0, i - 1, i);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const uv = loop.slice(0, -1).flatMap(([x, , z]) => [x / 4, z / 4]);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g, colour, { tex: ['blocks'], two: true });
}

export function foundation(c, p, corners) {
  const { k } = c;
  const kind = arcade(p),
    deep = kind === 'vault';
  const ring = (h, f) => [...corners, corners[0]].map(([x, z]) => [p.x + (x - p.x) * f, p.y + h, p.z + (z - p.z) * f]);
  strip(k, ring(-0.044, 0.996), ring(-0.67, 0.996), INK, 'ashlar');
  if (kind === 'open') {
    // Thin book leaves and the two isolated bell balconies get their
    // own suspended brackets. Cap the flat underside and leave it clear.
    underside(k, ring(-0.67, 0.996), LEAD);
    return;
  }
  const spring = deep ? -5.9 : -4.32;
  strip(k, ring(-0.67, 0.996), ring(-1.38, 0.964), SLATE, 'aged');
  const waist = deep ? 0.81 : 0.46,
    shoulder = deep ? 0.67 : 0.43;
  strip(k, ring(-1.38, 0.964), ring(spring, waist), INK, 'blocks');
  // Fluted keel. Stagger its point with the drop on the outer piers.
  strip(k, ring(spring, waist), ring(spring - 0.21, waist), BRASS);
  strip(k, ring(spring - 0.21, waist), ring(spring - 1.2, shoulder), SLATE, 'blocks');
  if (p.boss) {
    // The shallow common cap takes the ends of all the buttresses.
    // At this joint the five undersides have room to diverge.
    const base = ring(-7.9, 0.6);
    strip(k, ring(spring - 1.2, shoulder), base, LEAD);
    underside(k, base, SLATE);
    c.mount(p.x, p.y - 7.9, p.z, 0, 1, courtVault[p.role]);
    return;
  }
  const drop = deep ? max(12, 1.13 * p.r) : min(11, p.r + 0.8);
  strip(k, ring(spring - 1.2, shoulder), ring(spring - drop, 0.025), INK, 'ashlar');
  underside(k, ring(spring - drop, 0.025), INK);
  const r = min(0.97, p.r * 0.09);
  k.add(cyl(r, 0.27 * r, 1.35, 8), LEAD, { p: [p.x, p.y + spring - drop + 0.31, p.z] });
  k.add(cyl(0.33 * r, 0.025 * r, 1.38, 8), BRASS, { p: [p.x, p.y + spring - drop - 0.94, p.z] });
}

// Arch and drip mould share the same points. The upper steps of the
// profile project above the shadow line of the lower steps.
export function underBay(c, p, kind, x, z, yaw, width, bay) {
  const deep = kind === 'vault';
  const h = deep ? 5.9 : 4.32;
  c.mount(x, p.y, z, yaw, 1, (K, glass) => {
    const w = width / 2;
    for (const s of BOTH) {
      const side = [
        [1, -h],
        [0.96, -h * 0.84],
        [0.82, -h * 0.69],
        [0.54, -h * 0.52],
        [0, -1.23],
      ].map(([u, y]) => [u * w * s, y, 0.092]);
      rib(K, side, 0.25, SLATE, 0.38, 5);
      rib(
        K,
        side.map(([a, b]) => [a, b - 0.051, -0.273]),
        0.046,
        BRASS,
        0.051,
        4
      );
      rod(K, side[2], [0.81 * w * s, -1.04, 0.091], 0.086, LEAD, 0.18, 5);
    }
    stone(K, 0, -1.17, -0.084, 0.36, 0.61, 0.55, PALE);
    const gleam = deep && bay % 2 === 0;
    rod(gleam ? glass : K, [0, -1.39, -0.17], [0, -2.16, -0.17], 0.176, gleam ? [0x914531, 0xffbb69] : BRASS, 0.021, 5);
    if (!deep && bay % 2 === 0 && width > 3.1) c.put('Bridge', x, p.y - 0.85, z, yaw + PI, 0.81, width / 4.16);
  });
}

// A pair of shoulders return towards the load-bearing core. The boss
// galleries are carried by long bundled legs, the small landings hang
// from short corbels with a bronze point underneath each newel.
export function corbel(c, p, kind, x, z, yaw, i) {
  const deep = kind === 'vault';
  const length = deep ? (i % 2 ? 9.46 : 11.54) : i % 2 ? 4.74 : 5.71;
  const h = deep ? 5.9 : 4.32;
  c.mount(x, p.y, z, yaw, 1, K => {
    stone(K, 0, -length / 2 - 0.31, 0.07, 0.49, length - 0.52, 0.87, SLATE, 0, 'ashlar');
    stone(K, 0, -1.23, -0.094, 0.65, 0.97, 0.81, INK, 0, 'aged');
    stone(K, 0, -1.67, -0.07, 0.74, 0.123, 0.97, BRASS);
    stone(K, 0, -h, 0, 0.73, 0.27, 1.14, LEAD);
    stone(K, 0, -h + 0.13, 0, 0.78, 0.079, 1.16, GOLD);
    rod(K, [0, -h, -0.38], [0, -1.7, -0.38], 0.108, BRASS, 0.064, 5);
    const a = [0, -length + 0.34, 0],
      b = [0, -length - 1.65, 0];
    rod(K, a, b, 0.387, SLATE, 0.057, 6);
    rod(K, [0, -length, 0.02], [0, -length - 0.12, 0.02], 0.38, BRASS, 0.36, 6);
    rod(K, b, [0, b[1] - 0.45, 0], 0.072, GOLD, 0.007, 5);
  });
  // Scale the support points with the keel, including at corners and
  // on long narrow ledges. Each brace ends inside the lower shoulder.
  const inset = deep ? 0.59 : 0.34;
  const lower = [p.x + (x - p.x) * inset, p.y - h - 1.39, p.z + (z - p.z) * inset];
  rod(c.k, [x, p.y - h + 0.19, z], lower, 0.23, LEAD, 0.41, 5);
}
