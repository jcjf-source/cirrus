// The court has only one ceremonial carpet. All its pieces, including
// the folded noses on the stairs, are cut from the realm's painted cloth.
import { T, rng } from '../gfx.js';
import { Kit } from '../props.js';
import { put } from '../terrace_parts.js';
import { fabric } from '../realm_stone.js';
import { surface } from './stone.js';

const { sin, cos, hypot, abs, ceil, max, min } = Math;
export function weaver(w, image) {
  const mat = fabric(image, 0x8a1d28, { vertexColors: true, roughness: 0.94 });
  const map = mat.map;
  const lengths = [];
  // Threads are separate from the broad braid in the carpet texture.
  // Expose the warp only where a strip has actually been torn away.
  function fringe(p, x, z, a, points, R) {
    const k = new Kit();
    for (const [i, b] of points.entries()) {
      const q = points[i - 1];
      if (!q || b[2] !== q[2] || Math.abs(b[1] - q[1]) > 0.52) continue;
      const [u, v, d] = b;
      const du = q[0] - u,
        dv = q[1] - v;
      const n = ceil(hypot(du, dv) * 47);
      for (let j = 0; j < n; j++) {
        const h = R(0.036, 0.049),
          t = j / n;
        const X = u + t * du,
          Z = v + t * dv,
          w = R(0.014, 0.033),
          l = d * (R() ** 3 * 0.172 + 0.032);
        const cut = R(-0.098, 0.033);
        const g = surface(
          [X, h, Z, X + 0.009 * d, h, Z + w, X + l, 0.021, Z + w + cut, X + l * 0.979, 0.02, Z + w * 0.681 + cut],
          [0, 1, 2, 0, 2, 3],
          [0, 0, 0, 1, 1, 1, 1, 0]
        );
        k.add(g, j % 4 ? [0x4a2220, 0xa65537] : [0x8c5e38, 0xdab478], { two: true });
      }
    }
    if (k.n) put(w, k, x, p.y, z, a, false).name = p.stop + ' · broken braid';
  }
  if (map) mat.color.setRGB(2.45, 1.66, 1.37);
  function weave(p, x, z, u, v, width, options = {}) {
    const l = hypot(x - u, z - v),
      a = Math.atan2(u - x, v - z);
    const R = rng(Math.floor(1711 + 16 * l + 53 * (x + p.x) + 111 * (z + p.z)));
    const count = options.path ? options.path.length - 1 : max(2, ceil(l * (options.rips ? 5.1 : 2.61)));
    const xvals = [-1, -0.94, -0.83, -0.69, -0.38, -0.08, 0.2, 0.58, 0.81, 0.94, 1];
    const V = [],
      U = [],
      C = [],
      I = [];
    const m = xvals.length;
    // On separate lengths the loom can face either way. Use the world
    // axis, even when this particular piece begins at the higher end.
    const north = abs(v - z) > abs(u - x);
    const base = north ? p.z + z : p.x + x;
    const sign = Math.sign(north ? v - z : u - x);
    // The wool travels over both nosings and risers. Fit a complete
    // length of the repeat so it meets the other braid at each landing.
    const run = [0];
    if (options.path)
      for (let i = 1; i <= count; i++) {
        const [d, h] = options.path[i],
          [last, y] = options.path[i - 1];
        run.push(run[i - 1] + hypot(d - last, h - y));
      }
    const fray = options.fray ?? 1;
    const cuts = [];
    const end = xvals.map(() => (options.torn ? R(0.118, min(1.416, l / 3)) * fray : 0));
    const continuous = (p.x + x) * sin(a) + (p.z + z) * cos(a);
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        [d, h] = options.path?.[i] ?? [t * l, 0];
      const ends = i === 0 || i === count;
      const side = ends ? 0 : sin((continuous + d) * 0.88) * 0.026 * fray;
      const narrow = options.narrow ? max(0, (t - 0.655) / 0.345) : 0;
      const half = width * 0.5 * (1 - narrow * 0.395);
      const bites = [0, 0];
      if (!ends) {
        for (const dir of [0, 1]) bites[dir] = R() ** 7 * 0.274 * fray;
        for (const [at, sign, span, depth] of options.rips ?? []) {
          const f = sign < 0 ? 0 : 1;
          const dt = (d - at) / span;
          if (abs(dt) >= 1) continue;
          const profile = (1 - abs(dt)) ** 0.55 * R(0.694, 1.096);
          bites[f] += profile * depth;
        }
      }

      for (let j = 0; j < m; j++) {
        const b = xvals[j];
        const edge = abs(b) > 0.99;
        // Move the adjacent yarns with the torn edge so a deep bite
        // cannot fold the mesh back through itself or stretch the gold.
        const loss = min(half * 0.499, bites[b < 0 ? 0 : 1]);
        const tear = loss * abs(b) ** 1.88;
        const hem = end[j] * t ** min(6, max(1, l / 3.42));
        const wear = 0.33 * sin(3.55 * b + (continuous + d) * 0.13) ** 4 + 0.21 * R();
        const high = (options.lift ?? 0.033) + h + (ends ? 0.003 : fray ? 0.013 * R() : 0);
        const u = b * half - Math.sign(b) * tear;
        V.push(u + side, high, d - hem);
        if (edge && options.rips && loss > 0.114) cuts.push([u + side, d - hem, Math.sign(b)]);
        const coordinate = base + sign * ((options.path ? (l * run[i]) / run[count] : d) - hem);
        U.push(0.5 + (sign * u) / (half * 2), -coordinate / (width * 1.48));
        const tone = (edge ? 0.68 : 1) * (1 - wear * 0.54);
        C.push(tone, tone * (1 + wear), tone * (1 + wear));
        const k = i * m + j;
        if (j && i) I.push(k - m - 1, k - 1, k, k - m - 1, k, k - m);
      }
    }
    // Keep the stepped profile and the two braid lines at a distance.
    // The intermediate stitches occupy less than a pixel past the next
    // court. Both sets of indices address exactly the same textile.
    const fine = I.length;
    const columns = [0, 1, 5, m - 2, m - 1];
    let previous = 0;
    for (let i = 1; i <= count; i++) {
      const changes =
        options.path &&
        (options.path[i][1] !== options.path[i - 1][1] || options.path[i][1] !== options.path[i + 1]?.[1]);
      if (i !== count && i % 8 !== 0 && !changes) continue;
      for (let j = 1; j < columns.length; j++) {
        const a = columns[j - 1],
          b = columns[j];
        I.push(previous * m + b, i * m + a, i * m + b, previous * m + b, previous * m + a, i * m + a);
      }
      previous = i;
    }
    const g = surface(V, I, U);
    g.setDrawRange(0, fine);
    lengths.push({ g, fine, coarse: I.length - fine, x: p.x + (x + u) * 0.5, z: p.z + (z + v) * 0.5, r: l * 0.5 });
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const carpet = new T.Mesh(g, mat);
    carpet.name = p.stop + ' · runner';
    carpet.position.set(p.x + x, p.y, p.z + z);
    carpet.rotation.y = a;
    carpet.receiveShadow = true;
    w.g.add(carpet);
    if (cuts.length) fringe(p, p.x + x, p.z + z, a, cuts, R);
    return carpet;
  }
  function detail(_frustum, eye, range) {
    const limit = max(41, range * 1.68);
    for (const { g, fine, coarse, x, z, r } of lengths) {
      const far = (eye.x - x) ** 2 + (eye.z - z) ** 2 > (limit + r) ** 2;
      g.setDrawRange(far ? fine : 0, far ? coarse : fine);
    }
  }
  return { weave, mat, detail };
}

export function paths(s, p) {
  const run = (x, z, X, Z, width, o) => s.weave(p, x, z, X, Z, width, o);
  const along = (a, b, w = 6, x = 0, o) => run(x, a, x, b, w, o);
  const across = (a, b, w = 4, z = 0) => run(a, z, b, z, w);
  switch (p.role) {
    case 'entry':
    case 'sentries':
      along(-14, 14, 6, 0, {
        rips: [
          [7.76, -1, 1.486, 0.798],
          [21.82, 1, 1.514, 0.636],
        ],
      });
      break;
    case 'nave':
      along(-14, 14, 6, 0, {
        rips: [
          [7.74, -1, 0.795, 0.58],
          [23.267, 1, 1.262, 1.035],
          [24.029, 1, 0.516, 0.663],
          [25.44, -1, 0.746, 0.531],
        ],
      });
      break;
    case 'seat':
      along(-20.9, 31, 6, 0, {
        rips: [
          [2.56, -1, 1.434, 0.923],
          [24.026, 1, 1.693, 0.663],
        ],
      });
      across(-28, -3, 4.1, 13);
      across(3, 28, 4.1, 4);
      along(-31, -20, 1.7, 14, { torn: true });
      break;
    case 'parade':
      along(-24, 24, 4.2);
      across(2.1, 28, 4.1);
      break;
    case 'review':
      along(-7, 7, 3.3);
      break;
    case 'chapel':
      along(-27, 19.65, 4.2, 0, {
        torn: true,
        narrow: true,
        rips: [
          [14.36, 1, 1.45, 0.453],
          [34.04, -1, 2.618, 0.718],
        ],
      });
      along(9, 27, 4, 13.35, { torn: false });
      break;
    case 'chantry':
      across(-6, 9, 2.6);
      break;
    case 'fan':
      for (const d of [-1, 1]) {
        across(14.104 * d, 26 * d);
        along(14.104 * d, 26 * d, 4);
      }
      break;
    case 'trumpet':
      across(-6, 8);
      break;
    case 'blades':
      across(-27, 13.3, 4.1, -9);
      along(-6.95, 27, 3.3, 13);
      break;
    case 'lists':
      along(-26, -15, 3.3, 13, { torn: true });
      along(15, 26, 4);
      break;
    case 'gauge':
      along(-28, -16.8, 4);
      across(-26, -16.8);
      across(16.8, 26, 3.4);
      break;
    case 'pointer':
      across(-8, 6, 3.4);
      break;
    case 'doors':
      along(-31, 31);
      for (const d of [-1, 1]) across(3 * d, 29 * d, 4, -13);
      break;
    case 'seal':
      along(-29, -12);
      along(12, 29, 6, 0, {
        rips: [
          [1.74, 1, 0.726, 0.665],
          [7.449, -1, 1.621, 1.2],
        ],
      });
      break;
    case 'vigil':
      along(-8, 5);
      break;
    case 'witnesses':
      along(13, 28, 1.7, 14);
      across(-27, -13, 3.1, -6);
      break;
    case 'harness':
      across(12, 26, 3.1, -6);
      along(-29, -15, 3.1);
      along(14, 29, 3.1);
      break;
  }
}
