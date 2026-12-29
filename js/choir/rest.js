// 12. Past the last rack only the music box is left. A long run of
// missing steel teeth opens straight onto the night behind the instrument.
import { T, tor, box, cyl } from '../gfx.js';
import { Kit, lathe, propMat } from '../props.js';
import { BOTH, SLATE, INK, BRASS, GOLD, LEAD, WOOD, PEARL, stone, rod, rib, arch } from './stone.js';
import { plinth, TIN, COPPER, strip } from './carving.js';
import { gear } from './mechanism.js';

const { PI, sin, cos } = Math;
const axle = 3.2,
  scale = 1.6;
// Allow for the outer corner of a pin as the whole cylinder turns.
const pin = 0.557 * scale;
const clearance = 0.18,
  gap = 3.8;

// A gradual loss of the light as you step out of the organ. The sky
// responds to position, so the effect runs backwards when you return.
export function closeSky(w) {
  const { dome, lay } = w;
  const high = lay.byRole.keys.z - 4,
    low = lay.byRole.rest.z + 10;
  const targets = { hor: 0x090a16, mid: 0x050713, zen: 0x01020b, sun: 0x0b0913, lit: 0x1d1e36, shade: 0x0e0e26, deep: 0x030311 };
  // All layers, including clouds below the player, meet at one horizon.
  const colours = [],
    size = dome.material.uniforms.size,
    radius = size.value;
  w.g.traverse(m => {
    const u = m.material?.uniforms;
    if (!u?.hor || !u.sun || !u.G) return;
    for (const [key, value] of Object.entries(targets))
      if (u[key]) {
        const sky = u[key].value;
        colours.push({ sky, start: sky.clone(), end: new T.Color(value) });
      }
  });
  let last = -1;
  return () => {
    const t = Math.min(1, Math.max(0, (high - w.push.value.z) / (high - low)));
    if (t === last) return;
    last = t;
    const dark = t * t * (3 - 2 * t);
    size.value = radius * (1 - 0.999 * dark);
    for (const { sky, start, end } of colours) sky.lerpColors(start, end, dark);
  };
}

// Use the drum's own pivot so the winder's wings can never get out of
// step with the pins, even on a still frame or at reduced motion.
function windingKey(drum) {
  const K = new Kit();
  // The original small winder is enclosed by a fluted coupling. The
  // extension turns with it, through the bearing to the larger handle.
  K.add(
    lathe(
      [
        [0, -0.21],
        [0.51, -0.21],
        [0.62, -0.16],
        [0.62, 0.19],
        [0.56, 0.24],
        [0, 0.24],
      ],
      20
    ),
    LEAD,
    { p: [-1.5, 0, 0], r: [0, 0, PI / 2], tex: ['worn'] }
  );
  for (const x of [-1.31, -1.63]) K.add(tor(0.62, 0.033, 20), GOLD, { p: [x, 0, 0], r: [0, PI / 2, 0] });
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8;
    const p = x => [x, 0.62 * sin(a), 0.62 * cos(a)];
    rod(K, p(-1.64), p(-1.31), 0.025, COPPER, 0.025, 5);
    if (i % 2 === 0) rod(K, [-1.72, 0, 0], p(-1.64), 0.059, BRASS, 0.033, 6);
  }
  rod(K, [-1.4, 0, 0], [-4.83, 0, 0], 0.101, BRASS, 0.129, 10);
  for (const x of [-2.24, -3.76, -4.1, -4.69]) K.add(cyl(0.244, 0.23, 0.15, 12), GOLD, { p: [x, 0, 0], r: [0, 0, PI / 2] });
  for (const s of BOTH) {
    const p = [-4.97, 0.49 * s, 0];
    rod(K, [-4.67, 0, 0], [-4.97, s * 0.31, 0], 0.169, BRASS, 0.11, 8);
    K.add(tor(0.43, 0.087, 20), GOLD, { p, s: [0.83, 1, 1] });
    K.add(tor(0.347, 0.022, 20), COPPER, { p, s: [0.83, 1, 1] });
  }
  const m = new T.Mesh(K.build(), propMat());
  drum.add(m);
}

// Two bowed plates, each with an open web. The edges twist away from
// the observer around the spindle and curl back into the shoulders.
function cheek(K, s) {
  const controls = [
    [5.47, 0.51, 0],
    [5.82, 1, 0.23],
    [5.91, 1.69, 0.28],
    [5.64, 2.36, 0.12],
    [5.23, 2.96, 0],
    [5.1, 3.49, 0],
    [5.39, 4.21, -0.21],
    [6.08, 4.94, -0.59],
    [6.31, 5.79, -0.81],
    [6.19, 6.52, -0.68],
    [5.57, 7.43, -0.16],
    [5.08, 8.39, 0.23],
  ];
  const curve = new T.CatmullRomCurve3(controls.map(p => new T.Vector3(...p)));
  const path = curve.getPoints(44);
  const rim = (u, d) => path.map(({ x, y, z }, i) => [(x + u * (1 - 0.25 * (i / 44) ** 3)) * s, y, z + d]);
  for (const a of BOTH) {
    rib(K, rim(a * 0.51, 0), 0.233, INK, 0.531, 8);
    for (const b of BOTH) rib(K, rim(a * 0.55, b * 0.48), 0.073, GOLD, 0.083, 6);
  }
  // Open lattice with a pierced leaf between the two rails at each bend.
  const inner = rim(-0.48, 0),
    outer = rim(0.48, 0);
  for (let i = 0; i < path.length - 1; i += 4) {
    rod(K, inner[i], outer[i + 4], 0.079, BRASS, 0.09, 6);
    rod(K, inner[i], outer[i], 0.065, COPPER, 0.093, 6);
  }
  for (const t of BOTH) {
    const face = d => rim(d, 0.32 * t).slice(25);
    strip(K, face(-0.48), face(-0.19), COPPER);
    strip(K, face(0.19), face(0.48), COPPER);
    for (let i = 2; i < 43; i += 4) {
      const { x, y, z } = path[i],
        lean = (path[i + 1].x - path[i - 1].x) * 0.65;
      const leaf = [
        [0, -0.39],
        [0.18, -0.16],
        [0.2, 0.04],
        [0, 0.4],
        [-0.2, 0.04],
        [-0.18, -0.16],
        [0, -0.39],
      ];
      rib(
        K,
        leaf.map(([u, h]) => [s * (x + u + lean * h), y + h, z + t * 0.46]),
        0.04,
        GOLD,
        0.044,
        4
      );
    }
  }
  // A rolled steel plate visible from the winding side.
  for (const d of [0.71, -0.71]) {
    const flank = side => rim(d, side);
    strip(K, flank(-0.47), flank(0.47), INK, 'aged');
    for (let i = 3; i < path.length - 1; i += 4) {
      const { x, y, z } = path[i];
      K.add(tor(0.21, 0.036, 10), BRASS, { p: [(x + d) * s, y, z], r: [0, PI / 2, 0] });
    }
  }
  // A flat inset rosette on each bearing is readable from below.
  K.add(cyl(0.67, 0.82, 1.39, 16), BRASS, { p: [s * 5.21, axle, 0], r: [0, 0, PI / 2] });
  for (const u of [4.48, 5.94]) K.add(tor(0.673, 0.093, 20), GOLD, { p: [s * u, axle, 0], r: [0, PI / 2, 0] });
  for (const d of BOTH) {
    gear(K, 5.24 * s, axle, 0.79 * d, 0.86, 20, GOLD);
    gear(K, 5.68 * s, 1.77, 0.92 * d, 0.72, 16, BRASS);
    rod(K, [5.24 * s, axle, 0], [5.24 * s, axle, 1.06 * d], 0.193, LEAD, 0.16, 10);
    rod(K, [5.68 * s, 1.77, 0], [5.68 * s, 1.77, 1.08 * d], 0.185, GOLD, 0.141, 10);
  }
  stone(K, s * 5.09, 8.46, 0.25, 1.23, 0.23, 1.19, SLATE);
  stone(K, s * 5.09, 8.34, 0.25, 1.33, 0.073, 1.28, GOLD);
}

function comb(K) {
  // The two halves end at x = +/- 1.9 m. A few teeth snapped inside
  // their clamps. At midspan only a shallow lip survives above the pins.
  const lip = axle + pin + clearance;
  stone(K, 0, lip + 0.096, 0, 11.13, 0.192, 0.72, LEAD);
  for (const s of BOTH) {
    for (let i = 0; i < 12; i++) {
      const u = s * (gap * 0.5 + 0.104 + i * 0.245),
        h = [3.36, 3.56, 3.47, 3.27, 2.98, 2.76, 2.48, 2.32, 2.13, 1.96, 1.74, 1.6][i];
      const split = (s > 0 && i === 3) || (s < 0 && i === 9);
      const length = split ? h * 0.61 : h;
      const end = lip + length;
      // Long, flat steel tongues with filed shoulders. A narrow bevel on
      // alternating edges leaves a line of light between adjacent teeth.
      const at = (u0, v) =>
        [
          [lip, 0.104],
          [lip + 0.66, 0.104],
          [lip + 0.87, 0.092],
          [end - 0.12, 0.083],
          [end, 0.058],
        ].map(([y, w]) => [u + u0 * w, y, v]);
      for (const t of BOTH) {
        strip(K, at(-1, t * 0.11), at(1, t * 0.11), TIN);
        strip(K, at(t, -0.11), at(t, 0.11), LEAD);
        strip(K, at(t * 0.79, t * 0.114), at(t, t * 0.114), i % 2 ? PEARL : COPPER);
      }
      K.add(box(0.118, 0.048, 0.22), TIN, { p: [u, end, 0] });
      if (split) K.add(box(0.154, 0.18, 0.18), TIN, { p: [u, end + 0.021, 0], r: [0, 0.22, -0.47] });
      for (const t of BOTH) {
        stone(K, u, lip + 0.75, t * 0.116, 0.047, 0.72, 0.033, BRASS);
        rod(K, [u, lip + 0.43, t * 0.22], [u, lip + 0.43, t * 0.35], 0.064, GOLD, 0.047, 7);
      }
    }
    for (const t of BOTH) {
      stone(K, 3.58 * s, lip + 0.42, 0.23 * t, 3.78, 0.32, 0.19, BRASS);
      stone(K, 3.58 * s, lip + 0.57, 0.23 * t, 3.8, 0.047, 0.23, GOLD);
    }
    for (const t of BOTH) {
      const p = [s * 5.07, 8.29, 0.32 * t],
        q = [s * 2.38, 6.81, 0.24 * t];
      rod(K, p, q, 0.083, COPPER, 0.046);
      rod(K, q, [s * 2.38, 6.81, 0], 0.136, BRASS, 0.136, 7);
      rod(K, p, [s * 4.53, 7.13, 0.3 * t], 0.085, BRASS, 0.05);
      rod(K, [s * 4.53, 7.13, 0.3 * t], [s * 3.11, 7.22, 0.27 * t], 0.064, BRASS, 0.056);
    }
  }
}

function musicBox(c, { x, y, z }) {
  const body = c.put('Drum', x + 0.12 * scale, y + axle - 1.12 * scale, z + 0.16 * scale, 0, scale);
  windingKey(body.getObjectByName('drum'));
  c.mount(x, y, z, 0, 1, K => {
    for (const [u, h, w, H, d, tint] of [
      [0.11, 0, 6.52, 0.32, 3.69, SLATE],
      [0.11, 0.32, 6.24, 0.88, 3.14, INK],
      [0.12, 1.2, 6.38, 0.14, 3.29, WOOD],
      [0.13, 1.34, 6.39, 0.068, 3.36, GOLD],
    ])
      plinth(K, u, h, 0, w, H, d, 0.29, tint);
    for (let i = -2; i <= 2; i++) arch(K, 1.14 * i, 0.46, 1.59, 0.48, 0.65, 0.071, BRASS, 0.063, 6);
    for (const s of BOTH) {
      rod(K, [s * 2.24, axle, 0], [s * 5.24, axle, 0], 0.211, LEAD, 0.153, 12);
      plinth(K, 5.53 * s, 0, 0, 2.62, 0.32, 3.38, 0.31, SLATE);
      plinth(K, 5.53 * s, 0.32, 0, 2.41, 0.34, 3.04, 0.27, BRASS);
      cheek(K, s);
      arch(K, 3.72 * s, 0.76, 0, 1.67, 2.14, 0.234, WOOD, 0.32);
      rod(K, [5.2 * s, 2.24, 0.21], [2.52 * s, 0.77, 0.29], 0.134, BRASS, 0.17);
    }
    comb(K);
    // A displaced key and a sheared tooth lie in front of the manuals.
    K.add(box(0.2, 0.077, 0.68), PEARL, { p: [0.11, 0.098, 3.23], r: [-0.16, -0.79, 0.11] });
    K.add(box(0.17, 0.112, 1.16), TIN, { p: [2.26, 0.076, 3.28], r: [0.05, -1.91, 0.08] });
  });
  for (const s of BOTH) {
    for (const u of [5.51, 2.39, 0.87]) for (const d of BOTH) c.solid(x + s * u, y, z + d * 0.71, 1.1);
    c.solid(x + s * 6.19, y, z + 1.72, 0.61);
    c.put('Flowers', x + s * 6.19, y + 0.71, z + 1.72, 0, 1.09);
    c.furniture('Keys', x + s * 1.43, y + 0.039, z + 2.36, s * 0.122);
  }
}

export function rest(c, p) {
  if (!p.boss) return musicBox(c, p);
  c.medallion(p, 10.57, 'rest');
  for (const s of BOTH) {
    const { x, y, z } = p;
    c.put('Lancet', x + s * 13.34, y, z - 13.46, -s * 0.82);
    c.lantern(x + s * 7.22, y, z - 16.61, 0.66);
    c.lantern(x + s * 17.6, y, z - 2.42, 0.54);
    c.put('Flowers', x + s * 9.21, y + 0.43, z - 16.37, -s * 0.57, 1.13);
  }
}
