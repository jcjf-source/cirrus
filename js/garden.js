import { T, TAU, rng, cyl, box, tor, sph } from './gfx.js';
import { Kit, place } from './props.js';
import { landmark } from './landmarks.js';
import { paving, medallion, put, copies, release } from './terrace_parts.js';
import { dial } from './garden_floor.js';
import { slab, span, base, flat, canStand } from './realm_stone.js';
import { sweep } from './garden_walk.js';
import { clearOfExits, onFloor } from './footprint.js';
import { limestone, shade, bronze, gold, patina, rosette, topiary, vase, wisteria, tree } from './botanical.js';
import { conservatory, trellis } from './conservatory.js';
import { pools, orrery } from './garden_suns.js';

const { cos, sin, PI, ceil } = Math;
const skin = { wall: [0x332d38, 0x77685f], trim: bronze, cap: limestone, depth: 4.8, tile: 9.38, light: .939 };
const sides = [-1, 1];


function railing(K, l, pillar) {
  for (const [y, h, d, c] of [[.133, .327, .566, limestone], [.31, .087, .619, bronze],
    [.951, .211, .437, limestone], [1.061, .074, .479, gold]])
    K.add(box(l + .085, h, d), c, { p: [0, y, 0], tex: ['vein'] });
  const n = ceil(l / .531);
  for (let i = 0; i < n; i++) {
    const x = l * (i / n + .5 / n - .5);
    K.add(cyl(.061, .13, .587, 6), shade, { p: [x, .616, 0] });
    K.add(cyl(.112, .071, .114, 6), bronze, { p: [x, .817, 0] });
  }
  if (!pillar) return;
  K.add(box(.713, 1.317, .731), limestone, { p: [-l / 2, .658, 0], tex: ['ashlar'] });
  K.add(box(.811, .211, .807), bronze, { p: [-l / 2, 1.33, 0] });
  K.add(sph(.211, 8), gold, { p: [-l / 2, 1.571, 0] });
}

export function build(w, image) {
  const { P, court } = w.lay, R = rng(11207);
  const mat = paving(image, 0xd6c298, .73), clock = dial(null), seal = dial(court || 'gardeners');
  const sky = orrery(w), water = pools(w), house = conservatory(w);
  const lily = rosette(17, true), orchid = rosette(16, true), leaves = rosette(11, false);
  const planter = vase(), helix = topiary(), arbor = trellis(), cascade = wisteria(83), elm = tree(1521);
  const white = [], purple = [], grasses = [], urns = [], trees = [], vines = [], posts = [], arches = [];

  function island(p, index) {
    const K = new Kit(), dock = p.kind === 'dock', vault = p.kind === 'vault';
    slab(w, p, index, mat, skin, (bay, l, { i, run, at, n }) => {
      railing(bay, l, !run || i % 4 === 0);
      if (l > .541 && i % 2 === 0) {
        const [x, z] = at(0, .06);
        grasses.push(place(x, -.044, z, n, R(.632, 1.085)));
        if (R() < .339) vines.push(place(x, .346, z, n, .61));
      }
    });
    function flower(x, z, k, pale, bed = false) {
      if (!canStand(w, p, x, z, k * (bed ? 2.753 : 1.261))) return;
      const X = p.x + x, Z = p.z + z;
      let y = 0;
      if (bed) {
        K.add(cyl(2.86 * k, 3.19 * k, .303, 24), bronze, { p: [x, .151, z] });
        K.add(tor(2.826 * k, .176, 32), limestone, { p: [x, .375, z], r: flat });
        water.fill(X, .367, Z, k * 2.81, k * 2.81);
        y = .396;
      }
      const yaw = R(TAU);
      if (index !== 1 || !landmark(w, 'gardenTwinSun', X, Z, -Math.sign(x) * .9, k * .88, y))
        (pale ? white : purple).push(place(X, y, Z, yaw, k));
      w.halos.push([X, y + 3.31 * k, Z, k * 2.211, pale ? 0xffd091 : 0xe391ec]);
      base(w, p, x, z, k * (bed ? 2.753 : 1.261));
    }
    const top = (x, z, k) => {
      if (!canStand(w, p, x, z, k * 1.105)) return;
      posts.push(place(p.x + x, 0, p.z + z, R(TAU), k));
      base(w, p, x, z, .974 * k);
    };
    const grow = (x, z, yaw, k) => {
      if (!canStand(w, p, x, z, k * 1.871)) return;
      trees.push(place(p.x + x, 0, p.z + z, yaw, k));
      grasses.push(place(p.x + x, .08, p.z + z, yaw, 1.73 * k));
      base(w, p, x, z, k * 1.396, k * 9.26);
    };
    const solar = (x, z, k, cool) => {
      if (!canStand(w, p, x, z, k * 2.149)) return;
      sky.rise(p.x + x, p.z + z, k, cool);
      base(w, p, x, z, k * 2.19, k * 8.67);
    };
    const hedge = (x, z, yaw, k, lilac) => {
      arches.push(place(p.x + x, 0, p.z + z, yaw, k));
      if (lilac) {
        vines.push(place(p.x + x, 10.492 * k, p.z + z, yaw, 1.128 * k));
        for (const s of sides) vines.push(place(p.x + x + 2.886 * s * cos(yaw), 7.552 * k, p.z + z - 2.886 * s * sin(yaw), yaw, .741 * k));
      }
    };
    if (p.boss) {
      medallion(w, p, seal, 14.631);
      if (court === 'gardeners' || court === 'root') house.canopy(p, 22.674, 14.174, court === 'root');
      for (const s of sides) {
        if (court === 'gardeners') solar(s * 8.37, -17.788, 1.32, s === 1);
        else if (court === 'heliotrope') solar(s * 14.232, -13, 1.173, false);
        if (court === 'grafter' || court === 'root') grow(s * 9.41, -16.732, .52 * s, 1.341);
        for (let j = 0; j < 4; j++) {
          const a = (.224 + j * .369) * s, x = 18.361 * sin(a), z = -18.361 * cos(a);
          if (court === 'umbel') flower(x, z, 1.492, j % 2);
          else if (j !== 1) top(x, z, 1.264);
          if (court !== 'gardeners' && court !== 'root') hedge(22.501 * sin(a), -22.501 * cos(a), -a, 1.091, true);
        }
      }
    } else {
      medallion(w, p, clock, dock ? 3.967 : index === 4 ? 8.98 : index === 7 ? 6.203 : 4.382);
      if (p.stop && index === 7) {
        house.canopy(p, 16.55, 12.184, true);
        for (const s of sides) {
          grow(13.87 * s, -1.96, -.406 * s, 1.054);
          for (const t of sides) flower(s * 9.813, t * 7.925, 1.163, s > 0, true);
        }
      } else if (p.stop && index === 1) {
        for (const s of sides) {
          solar(s * 8.69, -9.44, 1.098, s < 0);
          top(s * 8.79, 8.76, 1.091);
          flower(s * 11.42, 5.951, .837, s < 0);
        }
      } else if (p.stop && index === 4) {
        for (const s of sides) top(s * 10.444, 8.617, 1.055);
        flower(-9.671, -9.275, 1.049, false, true);
        // The gnomon is an open triangle. The sun throws an actual
        // pointer into the inlay without closing any of the four doors.
        const g = new Kit();
        for (const s of sides) {
          const f = new T.Shape();
          f.moveTo(-.35, 0); f.lineTo(.381, 5.341); f.lineTo(4.341, 0); f.closePath();
          const h = new T.Path();
          h.moveTo(.381, .474); h.lineTo(.746, 3.916); h.lineTo(3.212, .474); h.closePath();
          f.holes.push(h);
          g.add(new T.ExtrudeGeometry(f, { depth: .102, bevelEnabled: false }), s === 1 ? bronze : patina, { p: [0, 0, .326 * s] });
        }
        g.add(box(5.337, .296, 1.347), shade, { p: [1.934, .133, 0], tex: ['vein'] });
        g.add(box(5.369, .095, 1.39), gold, { p: [1.934, .297, 0] });
        g.add(tor(.647, .071, 19), gold, { p: [.376, 5.343, 0] });
        g.add(sph(.139, 9), bronze, { p: [.376, 5.343, 0] });
        K.put(g, place(10.327, .042, -9.743, -2.644));
        for (const t of [0, 1.464, 2.936, 4.378])
          base(w, p, 10.327 + cos(-2.644) * t, -9.743 - sin(-2.644) * t, .68);
      } else if (dock || vault) {
        for (const s of sides) {
          top(-6.89, s * 4.061, .813);
          if (vault) flower(4.472, 4.387 * s, .869, s > 0);
        }
        if (dock) flower(-6.756, .072, 1.039, true);
        if (vault) for (let j = -2; j <= 2; j++) {
          const x = 7.448, z = j * 2.366;
          if (!clearOfExits(p, x, z, 2.39) || !onFloor(p, p.x + x, p.z + z)) continue;
          urns.push(place(p.x + x, 0, p.z + z, 0, 1.05));
          grasses.push(place(p.x + x, 1.586, p.z + z, 0, .419));
          base(w, p, x, z, 1.03);
        }
      } else {
        const s = p.x < 0 ? -1 : 1, orchard = index === 3, wild = index === 6;
        if (!p.stop) {
          for (const t of sides) {
            solar(t * p.r * .784, -.83, .908, t === 1);
            flower(t * p.r * .616, p.r * .643, .942, t === 1);
          }
        } else {
          for (let j = -1; j <= 1; j++) {
            const yaw = -s * PI / 2 + j * .41;
            const x = s * Math.cos(j * .41) * 16.932, z = j * 7.348;
            if (canStand(w, p, x, z, 3.89)) hedge(x, z, yaw, 1.094, index === 2 || wild);
          }
          if (orchard) grow(-9.01, 1.711, .32, 1.061);
          else if (wild) grow(-10.284, -1.61, -.19, 1.159);
          else flower(s * 9.374, .311, 1.378, s === 1, true);
          for (const t of sides) {
            const x = s * (wild ? 10.81 : 9.627), z = t * 6.218;
            if (index === 5 || wild) flower(x, z, 1.049, t < 0);
            else top(x, z, 1.161);
            flower(-s * 9.316, t * 1.547, 1.153, t > 0);
          }
        }
      }
    }
    if (K.n) put(w, K, p.x, 0, p.z);
  }

  function bridge(b) {
    if (b.bend) return sweep(w, b, mat, skin, railing);
    span(w, b, mat, skin, (K, { d, r, a, x, z }) => {
      const L = new Kit();
      railing(L, d * 2, true);
      for (const s of sides) {
        const u = s * r;
        K.put(L, place(u, 0, 0, s * PI / 2));
        K.add(box(.167, .076, d * 2), bronze, { p: [s * (r - .624), .039, 0] });
        if (d > 3.49) {
          const X = x + u * cos(a), Z = z - u * sin(a);
          urns.push(place(X, .432, Z, 0, .967));
          grasses.push(place(X, 1.94, Z, 0, .823));
        }
      }
    });
  }
  function horizon() {
    if (P[0].stop) for (const s of sides) {
      // The rounded walks close two lagoons all the way from the twin
      // suns to the dial. The glasshouse cuts into both of them.
      water.fill(s * 16.19, -1.64, -65, 20.619, 35.787);
      for (const z of [-49.101, -81.373]) {
        const x = s * 16.416;
        const K = new Kit();
        K.add(cyl(2.148, 2.682, 6, 13), shade, { p: [0, -4.76, 0], tex: ['ashlar'] });
        K.add(tor(2.104, .113, 16), bronze, { p: [0, -1.672, 0], r: flat });
        put(w, K, x, 0, z);
        (s < 0 ? purple : white).push(place(x, -1.759, z, R(TAU), 2.11));
      }
    }
    copies(w, lily, purple, rosette(17, true, true));
    copies(w, orchid, white, rosette(16, true, true));
    copies(w, leaves, grasses, rosette(11, false, true));
    copies(w, elm, trees);
    copies(w, planter, urns);
    copies(w, arbor, arches);
    copies(w, helix, posts);
    copies(w, cascade, vines, wisteria(83, true));
  }
  return {
    island, bridge, horizon, glaze: true,
    dispose() { release(mat, clock, seal); house.dispose(); sky.dispose(); water.dispose(); },
  };
}
