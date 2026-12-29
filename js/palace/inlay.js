// All the pavement is under the soles, including the three witness
// devices and the full 8 by 8 board. No encounter prop lives on this floor.
import { TAU, rng } from '../gfx.js';
import { polishedRadius } from './glaze.js';
import { Kit, place } from '../props.js';
import { BOTH, SLATE, BONE, BRASS, disk, ring, line, lozenge, stone, surface } from './stone.js';
const { PI, cos, sin } = Math;
export const AURUM = 0xd2a768,
  WARM = 0xa38257,
  DUSK = 0x403c39;

function ray(k, a, from, to, y, w, c) {
  line(k, from * sin(a), from * cos(a), to * sin(a), to * cos(a), y, w, c);
}
function corolla(k, r, big) {
  for (const [q, w, col] of [
    [1, 0.143, AURUM],
    [0.977, 0.26, DUSK],
    [0.942, 0.062, AURUM],
    [0.905, 0.045, WARM],
    [0.831, 0.067, WARM],
    [0.81, 0.104, DUSK],
    [0.71, 0.046, AURUM],
    [0.368, 0.09, AURUM],
    [0.346, 0.049, 0x5f4f41],
  ])
    ring(k, 0, 0, 0.023, q * r, w, col, 120);
  for (let i = 0; i < 64; i++) {
    const a = (i * TAU) / 64;
    const u = 0.874 * r;
    lozenge(k, u * sin(a), u * cos(a), 0.028, 0.059 * r, 0.055 * r, a, i % 2 ? WARM : 0x595352);
    if (i % 4 === 0) {
      ray(k, a, 0.807 * r, 0.99 * r, 0.033, 0.079, AURUM);
      const t = 0.761 * r;
      ring(k, t * sin(a), t * cos(a), 0.03, 0.294, 0.044, AURUM, 16);
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12;
    for (const d of BOTH) {
      const u = a + (PI * d) / 12;
      const t = a + 0.116 * d;
      line(k, sin(u) * r * 0.362, cos(u) * r * 0.362, sin(a) * r * 0.712, cos(a) * r * 0.712, 0.026, 0.072, WARM);
      line(k, sin(t) * r * 0.432, cos(t) * r * 0.432, sin(a) * r * 0.68, cos(a) * r * 0.68, 0.03, 0.044, AURUM);
    }
    lozenge(k, 0.526 * r * sin(a), 0.526 * r * cos(a), 0.025, 0.109 * r, 0.313 * r, a, i % 2 ? 0x635446 : 0xaf8c57);
    lozenge(k, 0.521 * r * sin(a), 0.521 * r * cos(a), 0.033, 0.074 * r, 0.217 * r, a, 0x837361);
    const u = a + PI / 12;
    ring(k, 0.637 * r * sin(u), 0.637 * r * cos(u), 0.031, 0.097 * r, 0.057, AURUM, 19);
    ray(k, u, r * 0.562, r * 0.698, 0.029, 0.072, WARM);
  }
  if (big)
    for (let i = 0; i < 36; i++) {
      const a = (i * TAU) / 36;
      ray(k, a, 0.257 * r, 0.344 * r, 0.031, i % 3 ? 0.065 : 0.143, i % 3 ? WARM : AURUM);
    }
}

// Sixteen radial pavements, in eight pairs. The cut corners follow the
// cross of runners, leaving a different light stone at each compass point.
function paradeGround(k) {
  const inner = 6.57;
  k.put(rosette(inner, false), place(0, 0, 0));
  for (const [r, w, c] of [
    [7.025, 0.601, 0x514946],
    [7.219, 0.092, WARM],
    [12.862, 0.111, AURUM],
    [13.339, 0.83, 0x514d47],
    [13.763, 0.089, WARM],
    [13.948, 0.226, 0x3e3735],
    [14.152, 0.098, AURUM],
    [14.513, 0.078, DUSK],
    [17.32, 0.183, DUSK],
    [18.241, 0.083, WARM],
  ])
    ring(k, 0, 0, 0.016, r, w, c, 136);
  const point = (r, a) => [sin(a) * r, cos(a) * r];
  function tessera(t, intensity, col) {
    const vertex = [],
      uv = [],
      index = [];
    for (const [r, a] of t) {
      const [u, v] = point(r, a);
      vertex.push(u, intensity, v);
      uv.push(0.5 + u / 10, 0.5 + v / 10);
    }
    for (let i = 2; i < t.length; i++) index.push(0, i - 1, i);
    k.add(surface(vertex, index, uv), col, { tex: ['vein', 1.47] });
  }
  const h = PI / 16;
  for (let i = 0; i < 16; i++) {
    const a = i * 2 * h;
    const course = offset => {
      const b = h - 0.006 - offset / 9.305;
      const r = 7.198 + offset,
        t = 12.74 - offset;
      return [
        [r, a - b + 0.083],
        [r + 0.927, a - b],
        [t - 0.624, a - b],
        [t, a - b + 0.061],
        [t + 0.119, a],
        [t, a + b - 0.061],
        [t - 0.624, a + b],
        [r + 0.927, a + b],
        [r, a + b - 0.083],
      ];
    };
    tessera(course(0), 0.016, 0x957553);
    tessera(course(0.105), 0.022, i % 2 ? 0x857e75 : 0xa99f89);
    tessera(course(0.396), 0.026, i % 2 ? 0x544b41 : 0x8e7652);
    tessera(course(0.475), 0.031, i % 2 ? 0x948c7c : 0xb3ac98);
    const low = point(7.688, a + h),
      high = point(12.151, a + h);
    line(k, ...low, ...high, 0.024, 0.067, AURUM);
    for (const [r, w, l] of [
      [7.322, 1.159, 1.74],
      [12.526, 1.512, 1.442],
    ]) {
      lozenge(k, ...point(r, a + h), 0.025, w, l, a + h, 0x5c5246);
      lozenge(k, ...point(r, a + h), 0.031, w * 0.656, l * 0.64, a + h, WARM);
    }
    if (i % 2 === 0) {
      lozenge(k, ...point(10.18, a), 0.036, 0.477, 3.441, a, 0xa28c68);
      lozenge(k, ...point(10.18, a), 0.041, 0.331, 2.533, a, 0xcab591);
    }
  }
  for (let i = 0; i < 88; i++) {
    const a = (i * TAU) / 88;
    lozenge(k, ...point(13.337, a), 0.024, 0.592, 0.404, a, i % 11 === 0 ? AURUM : 0x776955);
  }
}

function signature(k, r) {
  // The same open diadem as the silk. Twelve ivory barbs and the centre pin.
  for (const d of BOTH)
    for (let j = 0; j < 5; j++) {
      const t = j / 5;
      const u = (0.95 - 0.67 * t * t) * r * d,
        z = (0.47 - t * 1.54) * r;
      line(k, 0.05 * r * d, (0.76 - t * 1.45) * r, u, z, 0.035, 0.124 * r, BRASS);
      line(k, 0.056 * r * d, (0.73 - t * 1.45) * r, u, z - 0.046, 0.04, 0.056 * r, BONE);
      line(k, u, z, u * 0.93, z - 0.319 * r, 0.037, 0.076 * r, AURUM);
    }
  line(k, 0, r * 0.993, 0, -r * 0.977, 0.042, 0.113 * r, BRASS);
  lozenge(k, 0, -0.936 * r, 0.045, 0.213 * r, 0.58 * r, 0, 0xe6cca6);
  for (const d of BOTH) line(k, 0, r * 0.879, 0.53 * r * d, 0.639 * r, 0.045, 0.083 * r, AURUM);
}
export function rosette(r, big) {
  const k = new Kit();
  disk(k, 0, 0, 0.012, r + 0.14, 0x4a4647, 0.04, 96);
  disk(k, 0, 0, 0.017, r * 0.951, big ? 0x797266 : 0xb2aa95, 0.021, 96);
  disk(k, 0, 0, 0.022, r * 0.355, big ? 0x514b43 : 0x918165, 0.019);
  corolla(k, r, big);
  signature(k, r * 0.228);
  return k;
}

function border(k, w, d, col, start = 0, end = 0) {
  for (const sign of BOTH) {
    const x = sign * w * 0.5,
      z = sign * d * 0.5;
    for (const [off, size, y, c] of [
      [-0.429, 0.4, 0.018, 0x443b33],
      [-0.164, 0.113, 0.022, col],
      [0.205, 0.08, 0.024, col],
    ]) {
      if (!start) line(k, x + sign * off, -d * 0.5, x + sign * off, d * 0.5, y, size, c);
      if (!end) line(k, -w * 0.5, z + sign * off, w * 0.5, z + sign * off, y + 0.003, size, c);
    }
  }
}
export function tiles(k, n, m, pitch, kind) {
  const R = rng(6543);
  const colours =
    kind === 'onyx'
      ? [0x25242c, 0x34323a, 0x333138, 0x2c2b34]
      : kind === 'jury'
        ? [0x423d3b, 0x57504a, 0x776e60, 0x847b6d]
        : kind === 'board'
          ? [0x26252b, 0x372e2c, 0xd5c7ac, 0xe0cfaf]
          : [0x37373a, 0x484747, 0x988e7d, 0xb3a995];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const c = colours[Number(R() > 0.634) + 2 * ((i + j) % 2)];
      const x = (i - (n - 1) * 0.5) * pitch,
        z = (j - (m - 1) * 0.5) * pitch;
      const gap = kind === 'board' ? 0.025 : 0.018;
      stone(k, x, -0.048, z, pitch - gap, 0.121, pitch - gap, c, Math.floor(R(0, 4)) * PI * 0.5, 'vein');
    }
}

// Two quiet courses of chequered marble, cut on a radius. They lead
// around the press, leaving one uninterrupted route to a loose weapon.
function returnCourse(k) {
  const colour = [
    [0x393338, 0x4d4544],
    [0x897c6b, 0x766d60],
  ];
  const n = 52,
    R = rng(874);
  for (let j = 0; j < 2; j++) {
    const r = 12.546 + j * 1.819;
    for (let i = 0; i < n; i++) {
      const vertex = [],
        uv = [],
        ix = [];
      for (let u = 0; u <= 3; u++) {
        const a = (TAU * (i + 0.009 + (u * 0.982) / 3)) / n;
        for (let d = 0; d <= 1; d++) {
          const q = r + d * 1.798;
          vertex.push(q * sin(a), 0.0173, q * cos(a));
          uv.push(u / 3, d);
        }
        const b = u * 2;
        if (u) ix.push(b - 2, b - 1, b, b - 1, b + 1, b);
      }
      const c = colour[(j + i) % 2][Number(R() > 0.681)];
      k.add(surface(vertex, ix, uv), c, { tex: ['vein'] });
    }
  }
  for (const r of [12.479, 14.342, 16.219, 16.672]) ring(k, 0, 0, 0.024, r, r === 14.342 ? 0.057 : 0.112, WARM, 104);
  for (let j = 0; j < 52; j++) {
    const a = (TAU * (j + 0.5)) / 52;
    const r = 16.446;
    lozenge(k, r * sin(a), r * cos(a), 0.026, 0.873, 0.225, a, j % 4 ? DUSK : AURUM);
  }
}

function robing(k) {
  returnCourse(k);
  for (const r of [3.166, 3.858, 4.13, 4.403, 11.428, 12.13]) {
    ring(k, 0, 0, 0.019, r, r === 12.13 ? 0.69 : 0.101, r === 12.13 ? DUSK : WARM);
  }
  for (let j = 0; j < 24; j++) {
    const a = (j * PI) / 12;
    ray(k, a, 4.42, 11.39, 0.018, 0.069, DUSK);
    const r = 3.53;
    lozenge(k, r * sin(a), r * cos(a), 0.027, 0.263, 0.427, a, j % 3 ? WARM : AURUM);
    lozenge(k, 10.91 * sin(a), 10.91 * cos(a), 0.024, 0.284, 0.742, a, WARM);
  }
  const emblem = new Kit();
  signature(emblem, 2.52);
  k.put(emblem, place(0, 0, 0, PI * 0.5));
}

function answering(k) {
  for (const r of [2.671, 2.944, 9.952, 11.45, 12.13, 12.59, 16.27])
    ring(k, 0, 0, 0.017, r, r === 12.13 ? 0.69 : 0.096, r === 12.13 ? DUSK : WARM);
  for (let j = 0; j < 60; j++) {
    const a = (j * PI) / 30,
      r = 12.123;
    lozenge(k, r * sin(a), r * cos(a), 0.023, 0.48, 0.393, a, j % 5 ? 0x80705d : AURUM);
    if (j % 2) continue;
    ray(k, a, 10.011, 10.267, 0.021, 0.07, DUSK);
    if (j % 10 === 0) {
      for (const d of BOTH) ray(k, a + 0.048 * d, 13.021, 16.386, 0.021, 0.076, DUSK);
    }
  }
}

// The trial court echoes the landing at a quieter contrast. A narrow
// brass ring inside the last file marks the eight compass points.
function hearing(k) {
  tiles(k, 12, 12, 2.673, 'jury');
  border(k, 33.16, 33.16, 0x937a51);
  const rim = 0x8c7453;
  for (const [r, w, c] of [
    [15.932, 0.078, rim],
    [15.574, 0.541, DUSK],
    [15.781, 0.051, rim],
    [15.332, 0.065, rim],
    [14.996, 0.043, rim],
  ])
    ring(k, 0, 0, w > 0.5 ? 0.018 : 0.022, r, w, c, 144);
  for (let j = 0; j < 64; j++) {
    const a = (TAU * j) / 64;
    if (j % 8 === 0) {
      for (const d of BOTH) {
        ray(k, a + d * 0.029, 14.997, 15.948, 0.026, 0.065, rim);
        ray(k, a + d * 0.018, 14.227, 15.261, 0.025, 0.046, rim);
      }
    }
    lozenge(k, sin(a) * 15.548, cos(a) * 15.548, 0.026, j % 8 ? 0.277 : 0.366, j % 8 ? 0.117 : 1.986, a, rim);
  }
}

function board() {
  const k = new Kit();
  tiles(k, 8, 8, 2, 'board');
  border(k, 17.14, 17.14, 0xb99358);
  for (const d of BOTH)
    for (let i = 0; i < 8; i++) {
      const u = (i - 3.5) * 2;
      lozenge(k, u, 8.232 * d, 0.028, 0.43, 0.316, 0, 0xcca566);
      lozenge(k, 8.232 * d, u, 0.028, 0.317, 0.43, 0, 0xcca566);
    }
  return k;
}
function yard() {
  const k = new Kit();
  tiles(k, 12, 16, 3, 'parade');
  border(k, 36.85, 46.9, WARM, 0, 1);
  for (const d of BOTH)
    for (let i = -7; i <= 7; i++) {
      const z = i * 3;
      line(k, d * 16.41, z, d * 17.99, z, 0.022, 0.146, 0x8d7759);
      for (let j = 0; j < 5; j++) line(k, d * 17.46, z + 0.51 * j, d * 17.91, z + 0.51 * j, 0.023, 0.041, 0x9c8765);
    }
  return k;
}

function black() {
  const k = new Kit();
  tiles(k, 12, 12, 2.8, 'onyx');
  border(k, 34.35, 34.35, 0x8a7047);
  for (const d of BOTH)
    for (const t of BOTH) {
      for (const [u, v] of [
        [16.24, 4.01],
        [15.8, 3.63],
        [14.56, 1.97],
      ]) {
        line(k, d * v, t * u, d * u, t * v, 0.022, 0.049, 0x766249);
      }
      for (let i = 0; i < 7; i++) {
        const u = d * (16.31 - 0.42 * i),
          z = t * (16.2 - 0.42 * i);
        line(k, u, z, u - d * (0.73 + 0.74 * i), z, 0.024, 0.05, 0x7b6449);
        line(k, u, z, u, z - t * (0.73 + 0.74 * i), 0.023, 0.05, 0x7b6449);
      }
    }
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    ray(k, a, 1.802, 16.38, 0.023, 0.082, 0x917347);
    // A draughtsman's square, turned through an eighth. Its long points
    // stop at the circle. The narrow gilt recesses continue to the corners.
    for (const d of BOTH) {
      const tip = a + (d * PI) / 8;
      line(k, 3.24 * sin(tip), 3.24 * cos(tip), 9.168 * sin(a), 9.168 * cos(a), 0.029, 0.064, 0x866e4a);
      line(k, 4.437 * sin(tip), 4.437 * cos(tip), 11.196 * sin(a), 11.196 * cos(a), 0.03, 0.056, 0x826941);
      const x = d * 1.271;
      if (i % 2 === 0)
        line(
          k,
          3.209 * sin(a) + x * cos(a),
          3.209 * cos(a) - x * sin(a),
          16.621 * sin(a) + x * cos(a),
          16.621 * cos(a) - x * sin(a),
          0.025,
          0.08,
          0x776248
        );
    }
    lozenge(k, 8.41 * sin(a), 8.41 * cos(a), 0.023, 0.373, 1.647, a, 0x675947);
  }
  for (const r of [1.837, 2.032, 5.75, 8.442, 13.378]) ring(k, 0, 0, 0.021, r, 0.07, 0x80694a, 8, TAU, PI / 8);
  for (const [r, width, c] of [
    [2.966, 0.084, 0x8d744d],
    [7.436, 0.045, 0x79644b],
    [11.942, 0.124, 0x8c7049],
    [12.496, 0.702, 0x3e3a39],
    [12.918, 0.096, 0x9a7a50],
    [13.414, 0.132, 0x65563f],
    [14.091, 0.076, 0x967751],
  ]) {
    ring(k, 0, 0, 0.02, r, width, c, 144);
  }
  for (let i = 0; i < 96; i++) {
    const a = (TAU * i) / 96;
    ray(k, a, 12.783 - (i % 4 === 0 ? 0.582 : 0.216), 12.783, 0.029, i % 4 === 0 ? 0.118 : 0.092, 0x95764c);
    if (i % 4 === 0) {
      lozenge(k, 13.399 * sin(a), 13.399 * cos(a), 0.034, 0.51, 1.289, a, 0x89714d);
      lozenge(k, 13.393 * sin(a), 13.393 * cos(a), 0.038, 0.224, 0.852, a, 0x453b34);
    }
  }
  return k;
}

function grate() {
  const k = new Kit();
  stone(k, 0, -0.106, 0, 3.45, 0.237, 3.45, 0x15161a);
  for (const d of BOTH) {
    stone(k, d * 1.721, -0.017, 0, 0.17, 0.091, 3.581, BRASS);
    stone(k, 0, -0.017, d * 1.745, 3.25, 0.095, 0.128, BRASS);
  }
  for (let j = -5; j <= 5; j++) {
    stone(k, j * 0.288, -0.022, 0, 0.079, 0.106, 3.37, SLATE);
    stone(k, 0, -0.027, j * 0.288, 3.37, 0.092, 0.083, SLATE);
  }
  return k;
}
export function pavingMarks(s, p) {
  const k = new Kit();
  switch (p.role) {
    case 'entry':
    case 'sentries':
    case 'nave':
      for (const d of BOTH)
        for (const [r, w, c] of [
          [3.36, 0.104, 0x967952],
          [3.788, 0.4, 0x42342d],
          [4.084, 0.056, 0xbfa887],
        ])
          line(k, r * d, -14, r * d, 14, 0.019, w, c);
      break;
    case 'seat':
      for (const d of BOTH) {
        for (const x of [3.18, 3.41]) line(k, x * d, -20.54, x * d, 30.94, 0.019, 0.068, WARM);
        for (const z of [-20.73, 19.982]) k.put(grate(), place(d * 15.73, 0, z));
        for (let j = 0; j < 8; j++) lozenge(k, d * 4.601, -18.51 + 4.187 * j, 0.022, 0.739, 1.14, 0, 0x9b8b70);
      }
      break;
    case 'doors':
      for (const d of BOTH) {
        k.put(grate(), place(d * 10.684, 0, -20.98));
        k.put(grate(), place(d * 18.681, 0, 14.98));
        for (const x of [3.19, 3.41]) line(k, x * d, -30.95, x * d, 30.95, 0.019, 0.076, WARM);
      }
      break;
    case 'seal':
      k.put(rosette(12.061, true), place(0, 0, 0));
      for (const d of BOTH)
        for (const t of BOTH) {
          for (const a of [1.169, 0.47]) {
            const u = d * sin(a),
              v = t * cos(a);
            line(k, 12.174 * u, 12.174 * v, 25.513 * u, 25.513 * v, 0.021, 0.133, 0x554636);
            lozenge(k, 16.94 * u, 16.94 * v, 0.02, 0.76, 2.79, d * t * a, WARM);
          }
          k.put(grate(), place(d * 13.48, 0, t * 24.88));
        }
      break;
    case 'parade':
      k.put(yard(), place(0, 0, 0));
      break;
    case 'board':
      k.put(board(), place(0, 0, 0));
      break;
    case 'jury':
      hearing(k);
      break;
    case 'gauge':
      k.put(black(), place(0, 0, 0));
      break;
    case 'fan':
      paradeGround(k);
      break;
    case 'harness':
      robing(k);
      break;
    case 'witnesses':
      answering(k);
      break;
    case 'lists':
      for (const [q, b, c] of [
        [0, 0.29, DUSK],
        [0.212, 0.061, WARM],
        [-0.212, 0.061, WARM],
      ])
        line(k, q, -25.44, q, 25.44, 0.019, b, c);
      // Hoof-worn lanes, with the same seam in brass at each edge.
      for (const d of BOTH) {
        for (const [x, w, c] of [
          [7.23, 0.069, WARM],
          [7.578, 0.57, 0x4a3031],
          [7.927, 0.102, WARM],
          [8.128, 0.069, DUSK],
          [15.62, 0.116, DUSK],
        ]) {
          line(k, d * x, -25.43, d * x, 25.43, 0.02, w, c);
        }
        for (let j = -6; j <= 6; j++) {
          const z = j * 3.82;
          lozenge(k, d * 7.57, z, 0.028, 0.401, 0.804, 0, 0xa2835f);
          for (const f of BOTH) line(k, d * 8.268, z + f * 0.357, d * 8.783, z, 0.024, 0.05, DUSK);
        }
        for (const t of BOTH) {
          for (const x of [2.037, 4.314, 13.266]) {
            line(k, d * x, 13.62 * t, d * (x + 0.983), 13.62 * t, 0.021, 0.084, WARM);
            line(k, d * x, 13.63 * t, d * x, 14.681 * t, 0.021, 0.091, WARM);
          }
        }
      }
      for (let i = -21; i <= 21; i++) {
        const r = i % 3 ? 0.41 : 0.784;
        line(k, -r, i, r, i, 0.022, 0.052, WARM);
      }
      break;
  }
  if (!k.n) return;
  const glaze = polishedRadius[p.role] ? s.polished : undefined;
  const pattern = s.model(p, 'marquetry', k, 0, 0, 0, 0, false, glaze);
  pattern.receiveShadow = true;
}
