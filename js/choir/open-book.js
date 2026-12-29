// 03. The reading floor is a sheet of stone set in an open book. Walk
// around the lectern, up either page and back across the head of the spine.
import { BOTH, INK, SLATE, PALE, GOLD, BRASS, WOOD, arch, rib, rod, stone } from './stone.js';
import { plinth, strip, rank, panels, TIN, RUBY } from './carving.js';
import { shaft, cap } from './architecture.js';
import { windowBay } from './casing.js';
import { FULL } from './route.js';

const { PI } = Math;
const parchment = [0x94806d, 0xfce5b4],
  cut = [0xa38864, 0xe7ce96];
const clamp = t => Math.min(1, Math.max(0, t));

function leaf(K, s) {
  // Look along -Z: the front and back edges curl up near the clasps.
  // The outer leaves splay fourteen degrees in plan round a straight
  // walking surface. The two brass corner caps embrace the whole stack.
  const width = z => 15.02 + 10.5 * clamp((-z - 7.6) / 10.5) * Math.tan((14 * PI) / 180);
  const height = z => 4 * clamp((-z - 8.05) / FULL);
  const stops = [6.37, 5.57, 3, 0.4, -3, -5.4, -7.6, -8.05, -10.1, -12.4, -14.63, -8.05 - FULL, -18.1, -20.49, -24.32, -28.6, -29.27];
  const ts = [0, 0.059, 0.13, 0.21, 0.34, 0.49, 0.68, 0.79, 0.88, 0.96, 1];
  const page = (u, z, i) => {
    const t = i / 7,
      w = width(z) - 0.69 * t;
    // The leaf lies beneath the altar. Only its upturned edge rises
    // above the paving, clear of the slotted rail on the walkable side.
    const curl = 0.48 * Math.sin(u * PI) ** 0.71 + 0.59 * u ** 5;
    const paper = 0.066 * Math.sin(z * 1.83 + t * 13.7) * Math.sin(PI * t);
    return [s * (1.03 + (w - 1.03) * u), height(z) - 1.96 + t * 1.36 + curl + paper, z];
  };
  for (let i = 0; i < 8; i++) {
    const colour = i === 0 ? WOOD : i % 2 ? parchment : cut;
    for (const z of [stops[0], stops.at(-1)]) {
      const front = ts.map(u => page(u, z, i));
      strip(
        K,
        front,
        front.map(([x, y, z]) => [x, y - 0.21, z]),
        colour,
        'aged'
      );
      strip(
        K,
        front,
        front.map(([x, y, z]) => [x, y, z + (z > 0 ? -0.79 : 0.97)]),
        colour
      );
    }
    const side = stops.map(z => page(1, z, i));
    strip(
      K,
      side,
      side.map(([x, y, z]) => [x, y - 0.2, z]),
      colour,
      'aged'
    );
    if (i < 7)
      strip(
        K,
        side,
        side.map(([x, y, z]) => [x - s * 0.86, y - 0.1, z]),
        colour
      );
    else {
      // Rule the illuminated border *on* the curl of the upper leaf.
      // The two bends let a strip of the next leaf show below it.
      function margin(d, z, lift = 0) {
        const [x, y] = page(1, z, 7);
        const roll = 0.36 * Math.exp(-d * 1.6) - 0.129 * d + 0.073 * Math.sin(0.45 * z + 0.7) * clamp(1 - d * 0.48);
        return [x - d * s, y + roll + lift, z];
      }
      const edge = d => stops.map(z => margin(d, z));
      const bands = [
        [0, cut],
        [0.082, GOLD],
        [0.148, parchment],
        [0.235, BRASS],
        [0.282, parchment],
        [0.43, [0x512c2a, 0x994133]],
        [0.513, parchment],
        [0.68, parchment],
        [1.14, parchment],
        [1.63, parchment],
        [2.73, parchment],
        [4.84, null],
      ];
      strip(K, side, edge(0), cut);
      for (let j = 0; j < bands.length - 1; j++) strip(K, edge(bands[j][0]), edge(bands[j + 1][0]), bands[j][1]);
      // Rubricated flourishes alternate with tiny chased brass lozenges.
      // Only engrave the splayed, exposed parts of the paper.
      for (let n = 0; n < 19; n++) {
        const z = -8.44 - 0.96 * n;
        const flourish = (a, b, lift = 0.026) => margin(a, z + b, lift);
        const diamond = r => [
          flourish(0.91, r),
          flourish(0.91 - r * 0.81, 0),
          flourish(0.91, -r),
          flourish(0.91 + r * 0.81, 0),
          flourish(0.91, r),
        ];
        const path = diamond(0.29);
        for (let i = 1; i < path.length; i++) rod(K, path[i - 1], path[i], 0.038, n % 3 ? BRASS : GOLD, 0.036, 4);
        for (const sign of BOTH) {
          rod(K, flourish(0.97, 0), flourish(1.43, 0.38 * sign), 0.044, [0x593329, 0x942c2f], 0.021, 4);
          rod(K, flourish(1.43, 0.38 * sign), flourish(1.51, 0.17 * sign), 0.024, BRASS, 0.044, 4);
        }
      }
    }
    if (i === 0) {
      for (let j = 1; j < stops.length; j++) {
        strip(
          K,
          ts.map(u => page(u, stops[j - 1], i)),
          ts.map(u => page(u, stops[j], i)),
          WOOD,
          'plank'
        );
        rod(K, side[j - 1], side[j], 0.095, GOLD, 0.095, 6);
      }
    }
  }
  for (const z of [5.82, -28.76]) {
    const u = width(z);
    for (const t of [0, 1]) {
      const y = height(z) - 1.37 + t * 1.44;
      stone(K, s * (u - 0.99), y, z, 2.32, 0.19, 1.66, GOLD);
      if (t) {
        for (const offset of BOTH) {
          const v = z + offset * 0.66;
          rod(K, [s * (u + 0.07), y, v], [s * (u - 0.61), y + 0.5, v], 0.096, BRASS, 0.09, 6);
          rod(K, [s * (u - 0.61), y + 0.5, v], [s * (u - 1.64), y, v], 0.095, GOLD, 0.066, 6);
        }
      }
      stone(K, s * (u - 1.19), y + 0.12, z, 0.77, 0.072, 0.84, BRASS);
    }
    stone(K, s * (u + 0.07), height(z) - 0.7, z, 0.15, 1.39, 1.66, BRASS);
  }
  // Several deep flying brackets. Sight through them from the other branch.
  for (const z of [4.89, -3, -10.27, -18.3, -26.54]) {
    const y = height(z),
      a = width(z);
    shaft(K, s * 6.84, y - 11.65, z, 10, 0.58);
    const path = [
      [6.86, -8.43],
      [7.24, -6.32],
      [7.97, -4.78],
      [9.31, -3.52],
      [11.2, -2.62],
      [a - 2, -1.78],
      [a - 0.72, -1.49],
    ].map(([u, h]) => [u * s, y + h, z]);
    rib(K, path, 0.26, SLATE, 0.4, 8);
    rib(
      K,
      path.map(([x, y, z]) => [x, y, z + 0.376]),
      0.078,
      GOLD
    );
    for (const X of [9.62, 11.3, a - 1.24]) rod(K, [X * s, y - 1.1, z], [s * 6.88, y - 6.2, z], 0.143, BRASS, 0.23);
  }
}

function binding(c, p) {
  const { x, y, z } = p;
  c.mount(x, y, z, 0, 1, K => {
    for (const s of BOTH) {
      leaf(K, s);
      panels(K, 3.52 * s, -0.64, -8.09, 5.72, 4.52, 4);
      stone(K, 3.54 * s, 3.81, -8.26, 5.8, 0.44, 0.89, PALE, 0, 'ashlar');
      stone(K, 3.54 * s, 4.05, -8.22, 5.8, 0.065, 0.92, GOLD);
      stone(K, 3.54 * s, 1.61, -12.4, 5.8, 4.53, 8.21, INK, 0, 'blocks');
      stone(K, 3.54 * s, 3.74, -12.4, 5.8, 0.52, 8.22, SLATE, 0, 'ashlar');
      for (let i = 0; i < 3; i++) {
        const u = (i * 1.79 + 1.91) * s;
        arch(K, u, 2.23, -7.69, 0.86, 1.21, 0.096, GOLD, 0.16, 7);
        for (const t of BOTH) shaft(K, u + 0.8 * t, 0, -7.65, 2.33, 0.106, 6);
      }
      // A row of studs on the return where the book meets the second floor.
      for (let i = 0; i <= 8; i++) stone(K, s * (1.22 + i * 0.604), 4.08, -8.58, 0.21, 0.144, 0.24, GOLD);
      for (const u of [0.75, 0.92]) stone(K, s * u, 0.014, 0.02, 0.048, 0.025, 14.8, GOLD);
      c.put('Buttress', x + s * 9.16, y - 5.84, z + 2.97, s * PI * 0.37);
    }
    // Brass spine curling over the upper landing. A broad dark line
    // between two narrow ridges leaves the gilt edges readable far off.
    const back = [
      [6.4, -1.73],
      [6.46, -0.07],
      [6.36, 0.01],
      [-6.72, 0.01],
      [-7.15, 0.14],
      [-7.38, 0.48],
      [-7.4, 3.46],
      [-7.52, 3.84],
      [-7.92, 4.18],
      [-8.56, 4.31],
      [-15.65, 4.31],
      [-16.43, 4.26],
      [-17.02, 4.012],
    ];
    const seam = (u, off = 0) => back.map(([v, h]) => [u, h + off, v - off]);
    strip(K, seam(-0.79), seam(0.79), BRASS, 'aged');
    for (const s of BOTH) {
      strip(K, seam(0.79 * s), seam(0.79 * s, -0.23), GOLD);
      const edge = seam(0.76 * s, 0.01);
      for (let i = 1; i < edge.length; i++) rod(K, edge[i - 1], edge[i], 0.057, GOLD);
      strip(K, seam(0.56 * s, 0.02), seam(0.64 * s, 0.02), GOLD);
    }
    for (let i = 0; i < 5; i++) stone(K, 0, 0.59 + i * 0.67, -7.26, 1.56, 0.11, 0.31, GOLD);
    // Low gilded octagonal lectern base. No loose folio blocks the loop.
    plinth(K, 0, 0, 0, 3.26, 0.184, 2.36, 0.64, SLATE);
    plinth(K, 0, 0.18, 0, 3.03, 0.063, 2.23, 0.51, GOLD);
  });
  c.medallion(p, 4.11, 'folio');
  c.furniture('Lectern', x, y + 0.24, z);
  c.shade(x, y, z, 2.9, 0.71, 2.27);
  for (const s of BOTH) {
    c.put('Folio', x + s * 1.98, y + 0.018, z - 0.43 * s, s * 1.16);
    c.lantern(x + s * 5.16, y, z - 6.07, 0.77);
    const X = x + s * 11.95,
      Z = z + 0.48 * s,
      yaw = -s * 1.14;
    // Lift both rims clear of the page walk as they swing out over it.
    c.mount(X, y, Z, yaw, 1, K => {
      plinth(K, 0, 0, 0, 3.96, 0.192, 1.89, 0.31, SLATE);
      plinth(K, 0, 0.19, 0, 3.81, 0.052, 1.78, 0.26, GOLD);
    });
    c.furniture('Bell', X, y + 0.242, Z, yaw);
    c.put('Flowers', x + s * 14.86, y + 0.12, z - 3.92, (s * PI) / 2);
    c.furniture('Pew', x + s * 10.41, y, z + 5.42, -s * 2.7);
    c.put('Folio', x + s * 9.37, y, z + 4.31, 0.79);
  }
}

function head(c, p) {
  const { x, y, z } = p;
  for (const s of BOTH) {
    const u = 6.34 * s;
    windowBay(c, x + u, y, z - 4.97, -s * 0.026, 0.986, RUBY);
    for (const a of [-1.49, 0, 1.49]) c.solid(x + u + a, y, z - 4.98, 0.96);
    const X = x + s * 10.98;
    c.mount(X, y, z - 3.67, -s * 0.64, 1, K => {
      panels(K, 0, 0.15, 0, 5.21, 1.81, 7);
      rank(K, 0, 1.98, -0.07, 4.95, 11, v => 4.92 + 2.03 * s * v, TIN);
      for (const i of BOTH) {
        shaft(K, i * 2.71, 0, 0, 4.61, 0.29);
        cap(K, i * 2.71, 4.6, 0, 0.28);
      }
    });
    for (const a of [-1.9, 0, 1.9]) c.solid(X + 0.81 * a, y, z - 3.67 + 0.59 * s * a, 1.04);
    c.lantern(x + s * 3.9, y, z - 2.91, 0.89);
    c.furniture('Censer', x + s * 12.96, y, z + 1.08);
    c.put('Flowers', x + s * 14.81, y + 0.14, z + 2.97, (s * PI) / 2);
  }
  stone(c.k, x, y + 0.003, z, 1.56, 0.023, 11.86, BRASS);
  for (const s of BOTH) stone(c.k, x + s * 0.734, y + 0.006, z, 0.066, 0.023, 11.94, GOLD);
}

export function openBook(c, p) {
  if (p.role === 'pages') binding(c, p);
  else head(c, p);
}
