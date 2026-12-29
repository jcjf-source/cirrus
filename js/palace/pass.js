// Cut both sides of the high pass out of the same ring. Each summit has
// its own two shoulders. Three finer ridges run downhill and catch frost
// on the flatter stretches. Split at meridians to cull the unseen side.
import { T, TAU, noise, rng } from '../gfx.js';
import { inCloud } from './mist.js';
const { PI, abs, cos, sin, max, min } = Math;
let snowMap;
export function mountainStone(w) {
  snowMap ??= seams();
  return inCloud(w, new T.MeshBasicMaterial({ map: snowMap, vertexColors: true, side: T.DoubleSide }));
}
const sectors = 16;
// The frost gullies are considerably narrower than a mesh edge. Paint
// the last few scales on one tile and let the mip chain take over in haze.
function seams() {
  const w = 384,
    h = 192,
    pixels = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const height = j / h,
        x = (12 * i) / w;
      const crack = (u, v) => abs(2 * noise(u, v) - 1);
      const bed = x + 2.735 * height + 0.774 * noise(2.1 * x, 5 * height) + 0.189 * noise(5 * x + height, 32 * height);
      const field =
        1.24 * noise(bed, 4 * height) +
        0.68 * noise(bed * 2.3 + 4, 9 * height) +
        0.37 * crack(bed * 4.6, 21 * height) +
        0.21 * noise(bed * 9.74, 49 * height) +
        0.093 * noise(bed * 17.35, 92 * height);
      const striation = crack(i * 0.04, j * 0.392 + 2.131 * bed + field);
      const grey = max(0.11, min(1, 0.439 + (field - 1.287) * 0.95 + 0.201 * striation));
      const dex = (j * w + i) * 4;
      pixels[dex] = 255 * grey;
      pixels[dex + 1] = 255 * grey;
      pixels[dex + 2] = 255 * (0.921 * grey + 0.079);
      pixels[dex + 3] = 255;
    }
  const map = new T.DataTexture(pixels, w, h);
  map.name = 'Frost and slate';
  map.generateMipmaps = true;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.wrapS = map.wrapT = T.MirroredRepeatWrapping;
  map.needsUpdate = true;
  return map;
}

function summits(far) {
  const n = far ? 15 : 19,
    R = rng(far ? 4468 : 219);
  const peaks = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + R(-0.26, 0.26)) * TAU) / n;
    const y = R(0.409, 1.031);
    const pitch = R(0.182, 0.337);
    const d = R() > 0.43 ? 1 : -1;
    peaks.push([a, y, pitch * R(0.77, 1.22), pitch * R(0.55, 1.18)]);
    peaks.push([a + d * R(0.053, 0.18), y * R(0.65, 0.94), pitch * R(0.51, 1.1), pitch * R(0.53, 1.09)]);
  }
  return a => {
    let crest = 0.017;
    for (const [b, height, l, r] of peaks) {
      let t = a - b;
      if (t < -PI) t += TAU;
      if (t > PI) t -= TAU;
      const f = 1 - abs(t) / (t > 0 ? r : l);
      if (f > 0) crest = max(crest, height * f);
    }
    return crest;
  };
}

function range(far) {
  const h = summits(far),
    seed = far ? 108.71 : 15.04;
  return (a, t) => {
    // The toe of each ridge bends out into the valley. Sample the same
    // rock planes on both sides of a sector joint, including the last.
    const drift = (noise(2.41 * sin(a), 5.3 * cos(a) + seed) - 0.5) * 0.084;
    const u = a + drift * (1 - t);
    const dx = sin(u),
      dz = cos(u);
    const slope = u + (0.065 * sin(6 * u + 0.15) + 0.134 * cos(4 * u)) * (1 - t);
    const ex = sin(slope),
      ez = cos(slope);
    const f = (r, k = 0) => noise(ex * r + seed + k, ez * r + 32.515 + 0.47 * k);
    const rib = (r, k = 0) => 1 - abs(2 * f(r, k) - 1);
    const relief = h(slope + 0.03 * (f(26) - 0.5));
    const spine =
      relief * 0.816 +
      rib(8, 0.67) * 0.131 +
      0.138 * rib(19) +
      0.068 * rib(47, 0.14) +
      0.036 * f(117, 2.17) +
      0.017 * rib(148, 1.78);
    const height = (far ? 87 : 46) * spine + (far ? -12.05 : -16.43);
    const fold = rib(27, (1 - t) * 0.633) * 0.71 + 0.32 * rib(71, (1 - t) * 1.716);
    const incised = 0.633 * fold + 0.37 * rib(12, 1 - t);
    const apron = 44 * t ** 1.31 + 34 * (1 - relief) * t;
    const side =
      (far ? 73 : 0) +
      apron +
      f(4) * 18 +
      (incised - 0.53) * (23 + 0.18 * height) * sin(PI * t * 0.86) +
      2 * f(115, t * 3.8);
    const edge = (abs(dx) ** 4 + abs(dz) ** 4) ** -0.25;
    const x = (176 + side) * dx * edge,
      z = (251 + side) * dz * edge;
    const y =
      -36 +
      (height + 36) * t +
      sin(PI * t) * ((incised - 0.46) * 12 + f(13, t * 1.342) * 6 - 3) +
      1.49 * (f(83, t * 4.691) - 0.5);
    return [x, y, z, fold];
  };
}

export function pass(w, far, rock) {
  const sample = range(far);
  const n = far ? 74 : 107,
    m = far ? 12 : 20;
  const width = n * sectors;
  const rows = Array.from({ length: m + 1 }, (_, j) =>
    Array.from({ length: width }, (_, i) => sample((TAU * i) / width, j / m))
  );
  const a = new T.Vector3(),
    b = new T.Vector3(),
    norm = new T.Vector3();
  const sun = new T.Vector3(-0.812, 0.536, -0.34).normalize();
  const umber = new T.Color(far ? 0x687079 : 0x444751);
  const blue = new T.Color(far ? 0x494b5b : 0x242838);
  const ice = new T.Color(far ? 0xffefd6 : 0xd7cebb),
    frost = new T.Color(0xb6bcc6);
  const tone = new T.Color(),
    snow = new T.Color(),
    mist = new T.Color(0x727281);
  for (let j = 0; j < sectors; j++) {
    const pts = [],
      ix = [],
      surface = [],
      colors = [];
    for (let v = 0; v <= m; v++)
      for (let u = 0; u <= n; u++) {
        const i = (n * j + u) % width;
        const [x, y, z, fold] = rows[v][i];
        pts.push(x, y, z);
        surface.push(
          ((n * j + u) * 18) / width + 0.23 * noise(0.016 * x + 0.031 * y, 0.019 * z),
          y / 65 + (v / m) * 0.171 + fold * 0.067
        );
        if (u && v) {
          const t = v * (n + 1) + u;
          if ((v + i) % 2) ix.push(t - n - 2, t - n - 1, t, t - n - 2, t, t - 1);
          else ix.push(t - n - 2, t - n - 1, t - 1, t - 1, t - n - 1, t);
        }
        const p = rows[v][(i + width - 1) % width],
          q = rows[v][(i + 1) % width];
        const l = rows[max(0, v - 1)][i],
          r = rows[min(v + 1, m)][i];
        a.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
        b.set(r[0] - l[0], r[1] - l[1], r[2] - l[2]);
        norm.crossVectors(b, a).normalize();
        if (norm.x * x + norm.z * z > 0) norm.negate();
        const lit = max(0, norm.dot(sun));
        const mottled = noise(x * 0.26 + z * 0.125, y * 0.331 + z * 0.357) - 0.5;
        const lichen = sin(y * 2.1 + 0.141 * x + 0.29 * z + 5 * fold) * 0.083 + mottled * 0.217;
        const run = max(0, (far ? y - 47 : y - 26.3) * 0.035 + 1.456 * (norm.y - 0.436) + 0.176 * fold + lichen * 1.76);
        tone.copy(blue).lerp(umber, min(1, 0.156 + 0.823 * lit + 0.243 * fold + lichen));
        snow
          .copy(frost)
          .lerp(ice, lit)
          .multiplyScalar(0.4 + 0.814 * lit);
        tone
          .lerp(snow, min(1, run) * 0.94)
          .multiplyScalar(0.776 + 0.479 * fold + 1.16 * lit + lichen)
          .lerp(mist, 0.32 * min(1, max(0, (9 - y) / 24)));
        colors.push(tone.r, tone.g, tone.b);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(surface, 2));
    g.setIndex(ix);
    const mtn = new T.Mesh(g, rock);
    mtn.name = far ? 'The high pass' : 'Ice and scree';
    w.g.add(mtn);
  }
}
