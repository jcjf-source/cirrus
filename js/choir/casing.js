// Sheet C. Four-metre cases stand between the choir and the open air.
// The pipe shelf sits 2.4 m up. Walk round to see the valves, return
// ducts and 1.4 m service aisle that lead to the Silent Keys.
import { cyl, tor } from '../gfx.js';
import { BOTH, INK, SLATE, PALE, BRASS, GOLD, WOOD, LEAD, stone, rod, frame, arch } from './stone.js';
import { lightBay, pipe, panels, jewel, COBALT, RUBY } from './carving.js';
import { shaft, cap, ogive } from './architecture.js';

const { PI } = Math;

function casing(K, G, exposed, tint) {
  // Both faces have depth. At an open bay the rear grate is removed.
  stone(K, 0, 3.71, -0.17, 3.89, 7.38, 0.32, INK, 0, 'blocks');
  for (const [y, h, d, t] of [
    [0.13, 0.26, 2.2, SLATE],
    [2.23, 0.28, 2.2, PALE],
    [2.43, 0.07, 2.12, GOLD],
    [6.96, 0.55, 1.9, SLATE],
    [7.27, 0.09, 2, GOLD],
    [7.4, 0.19, 2.13, PALE],
  ])
    stone(K, 0, y, 0, 4, h, d, t, 0, 'aged');
  for (const s of BOTH) {
    stone(K, s * 1.84, 3.72, 0, 0.31, 7.36, 1.88, SLATE, 0, 'ashlar');
    shaft(K, s * 1.78, 0, 0.94, 5.8, 0.19, 6);
    arch(K, s * 0.83, 1.24, 0.58, 0.74, 0.9, 0.11, BRASS, 0.12, 6);
    stone(K, s * 1.64, 1.15, 0.52, 0.16, 2.23, 0.47, WOOD);
    // Return elbows on the sky face. The maintenance rail is quite
    // separate from the front plinth. Its gap runs into the next bay.
    const x = 1.1 * s;
    pipe(
      K,
      [
        [x, 6.2, -0.12],
        [x, 6.04, -0.71],
        [x, 5.63, -0.87],
        [x, 1, -0.87],
        [x, 0.51, -0.73],
        [s * 0.49, 0.45, -0.33],
      ],
      0.16
    );
    rod(K, [x, 2.3, -0.87], [x, 2.5, -0.87], 0.22, GOLD);
    stone(K, s * 1.69, 3.8, -1.54, 0.15, 7.28, 0.16, WOOD, 0, 'plank');
    rod(K, [s * 1.7, 1.02, -0.72], [s * 1.7, 2.1, -2.06], 0.069, BRASS);
  }
  if (!exposed) {
    panels(K, 0, 0.25, 0.47, 3.3, 1.73, 5);
    lightBay(K, G, 0, 3.5, -0.48, 2.14, 3.32, tint);
  } else {
    // A removable panel showing the ladder and the service side of a rank.
    for (const s of BOTH) stone(K, 0.43 * s, 1.55, -1.95, 0.07, 3.1, 0.07, GOLD);
    for (let i = 0; i < 8; i++) stone(K, 0, 0.32 + i * 0.35, -1.95, 0.93, 0.051, 0.08, BRASS);
    for (let i = -3; i <= 3; i++) rod(K, [i * 0.19, 2.34, -0.43], [i * 0.19, 6.94, -0.43], 0.035, BRASS);
  }
  stone(K, 0, 2.22, -1.43, 4, 0.27, 1.6, WOOD, 0, 'plank');
  for (let i = 0; i < 9; i++) stone(K, (i - 4) * 0.45, 2.69, -2.1, 0.045, 0.74, 0.051, BRASS);
  stone(K, 0, 3.06, -2.1, 4, 0.093, 0.15, GOLD);
}

// A small pair of metal shutters on the exposed cheek of a pipe case.
// The relief is shallow so that the clear width of the aisle is unchanged.
function cheek(K, G) {
  for (const [h, width, depth, tint] of [
    [0.19, 0.28, 0.22, INK],
    [0.36, 0.06, 0.246, GOLD],
    [2.26, 0.17, 0.21, BRASS],
    [2.39, 0.055, 0.22, GOLD],
    [7.09, 0.31, 0.2, INK],
    [7.24, 0.073, 0.24, GOLD],
    [7.39, 0.18, 0.21, SLATE],
  ])
    stone(K, 0, h, 0, 2.43, width, depth, tint);
  for (const s of BOTH) {
    const u = 0.467 * s;
    // The two toe boards below the pipe shelf and the long, folded
    // openings above it. Their tips share one pointed stone hood.
    stone(K, u, 1.31, 0.025, 0.82, 1.61, 0.079, WOOD, 0, 'plank');
    for (const t of BOTH) {
      const a = u + 0.37 * t;
      rod(K, [a, 0.55, 0.069], [a, 2.11, 0.069], 0.036, BRASS, 0.045, 5);
      rod(K, [a, 2.41, 0.07], [a, 5.48, 0.07], 0.061, BRASS, 0.042, 5);
      rod(K, [a, 2.68, 0.072], [u, 3.39, 0.072], 0.029, GOLD, 0.029, 4);
    }
    rod(K, [u, 0.67, 0.08], [u, 1.89, 0.08], 0.16, BRASS, 0.053, 4);
    stone(K, u, 4.02, 0.034, 0.62, 3.17, 0.068, INK);
    arch(K, u, 5.47, 0.064, 0.36, 0.6, 0.052, BRASS, 0.066, 5);
    for (let i = -1; i <= 1; i++) {
      const h = 4.89 + 0.56 * (1 - Math.abs(i));
      rod(K, [u + i * 0.172, 3.04, 0.092], [u + i * 0.172, h, 0.092], 0.052, i ? SLATE : PALE, 0.071, 5);
    }
    jewel(
      G,
      [
        [u, 4.58, 0.166],
        [u - 0.126, 4.92, 0.166],
        [u, 5.55, 0.166],
        [u + 0.126, 4.92, 0.166],
      ],
      COBALT[s + 1]
    );
    rod(K, [0.96 * s, 2.41, 0.068], [0.96 * s, 5.53, 0.068], 0.071, SLATE, 0.086, 6);
  }
  arch(K, 0, 5.48, 0.055, 0.94, 1.32, 0.091, SLATE, 0.092, 8);
  arch(K, 0, 5.48, 0.13, 0.87, 1.22, 0.023, GOLD, 0.038, 7);
  K.add(tor(0.24, 0.039, 12), BRASS, { p: [0, 6.12, 0.089] });
  jewel(
    G,
    [
      [0, 5.9, 0.082],
      [-0.174, 6.1, 0.082],
      [0, 6.39, 0.082],
      [0.174, 6.1, 0.082],
    ],
    0xb35f37
  );
}

export function caseRow(c, x, y, z, yaw, bays, { reverse = false, open = -1, omit = [], scale = 1, solid = false } = {}) {
  const local = frame(x, y, z, yaw, scale);
  for (let i = 0; i < bays; i++) {
    const u = (i - (bays - 1) * 0.5) * 4;
    c.mount(...local(u, 0, 0), yaw, scale, (K, G) => casing(K, G, i === open, i % 2 ? RUBY : COBALT));
    if (!omit.includes(i)) {
      c.put('Pipes', ...local(u, 2.4, 0.51), yaw, scale);
      if (i % 2 === 0) c.put('Bellows', ...local(u, 0.24, reverse ? -1.54 : 1), yaw + (reverse ? PI : 0), scale);
    }
    if (i % 2 === 0) c.put('Bridge', ...local(u, -0.15, -0.8), yaw + PI, scale);
    if (solid) for (const d of [-1, 1]) c.solid(...local(u + d, 0, -0.38), 1.68 * scale);
  }
  // Cap only the exposed ends. The inner faces accept the next case.
  for (const s of BOTH) {
    c.mount(...local(s * (bays * 2 + 0.173), 0, -0.16), yaw + (s * PI) / 2, scale, cheek);
    c.mount(...local(s * bays * 2, 0, -0.16), yaw, scale, K => {
      stone(K, 0, 3.77, 0, 0.35, 7.52, 2.37, SLATE, 0, 'ashlar');
      for (const q of BOTH) stone(K, 0, 3.7, q * 1.21, 0.38, 7.41, 0.15, BRASS);
      shaft(K, 0, 0, 1.36, 7.34, 0.26, 6);
      cap(K, 0, 7.35, 1.36, 0.3);
    });
  }
}

// A vault over the open drop. Mount through a landing edge, not on the
// walking plane: the rear of the arch can be seen from a lower gallery.
export function flying(c, x, y, z, yaw, h, w, size = 1) {
  c.mount(x, y, z, yaw, size, K => {
    for (const s of BOTH) {
      shaft(K, (s * w) / 2, 0, 0, h, 0.39);
      cap(K, (s * w) / 2, h, 0, 0.45);
      stone(K, (s * w) / 2, -2.7, 0, 0.82, 5.51, 0.94, SLATE, 0, 'blocks');
    }
    ogive(K, 0, h - 0.3, 0, w / 2, w * 0.59, 0.28);
    arch(K, 0, h * 0.67, 0, w / 2 - 0.06, w * 0.46, 0.11, BRASS, 0.15);
  });
}

// A light set into a deep hood. All three lancets have leaded glass on
// both sides, with protection ribs and a separate stone drip mould.
export function windowBay(c, x, y, z, yaw, size = 1, colours = RUBY) {
  let panes;
  c.mount(x, y, z, yaw, size, (K, G) => {
    for (const s of BOTH) {
      shaft(K, s * 2.32, 0, 0, 5.68, 0.28);
      cap(K, s * 2.32, 5.69, 0, 0.41);
      stone(K, s * 2.02, 3.2, 0, 0.47, 6.4, 0.86, INK, 0, 'ashlar');
    }
    lightBay(K, G, 0, 0.44, 0.04, 3.62, 7.78, colours);
    panes = { g: G, x: 0, y: 4.33, width: 3.91, height: 7.94 };
    ogive(K, 0, 5.64, 0, 2.33, 3.33, 0.34);
    stone(K, 0, 0.18, 0, 4.9, 0.36, 1.14, PALE, 0, 'aged');
    stone(K, 0, 0.4, 0, 4.85, 0.11, 1.08, GOLD);
  });
  const at = frame(x, y, z, yaw, size);
  c.w.halos.push([...at(0, 4.96, 0.28), 6.91 * size, colours[2]]);
  return panes;
}

// Open hanging lamp and its three chains. A pierced shade and a cup
// with a nicked gold rim leave the flame visible from below.
export function thurible(c, x, y, z, drop = 2, size = 1) {
  c.mount(x, y, z, 0, size, (K, G) => {
    const h = -drop / size;
    rod(K, [0, 0, 0], [0, h + 0.92, 0], 0.027, LEAD, 0.032);
    K.add(tor(0.12, 0.035, 9), BRASS, { p: [0, h + 0.91, 0] });
    for (const [a, b, d, t, p] of [
      [0.41, 0.108, 0.31, BRASS, -0.15],
      [0.44, 0.44, 0.063, GOLD, 0.027],
      [0.1, 0.02, 0.27, GOLD, -0.408],
    ]) {
      K.add(cyl(a, b, d, 10), t, { p: [0, h + p, 0] });
    }
    for (let j = 0; j < 3; j++) {
      const a = (j * PI * 2) / 3;
      rod(K, [0.42 * Math.sin(a), h, 0.42 * Math.cos(a)], [0, h + 0.84, 0], 0.022, GOLD, 0.023, 4);
    }
    G.add(cyl(0.25, 0.32, 0.08, 9), 0xff8f35, { p: [0, h + 0.09, 0] });
  });
  const Y = y - drop;
  (c.w.flames ??= []).push([x, Y + 0.09 * size, z, size * 0.58]);
  c.w.halos.push([x, Y + 0.33 * size, z, size * 3.2, 0xff963b]);
}
