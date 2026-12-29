// The court has only one ceremonial carpet. All its pieces, including
// the folded noses on the stairs, are cut from the realm's painted cloth.
import { T, rng } from '../gfx.js';
import { fabric } from '../realm_stone.js';
import { surface } from './stone.js';

const { sin, cos, hypot, abs, ceil, max } = Math;
export function weaver(w, image) {
  const mat = fabric(image, 0x8a1d28, { vertexColors: true, roughness: 0.94 });
  const map = mat.map;
  if (map) mat.color.setRGB(2.45, 1.66, 1.37);
  function weave(p, x, z, u, v, width, options = {}) {
    const l = hypot(x - u, z - v),
      a = Math.atan2(u - x, v - z);
    const R = rng(Math.floor(1711 + 16 * l + 53 * (x + p.x) + 111 * (z + p.z)));
    const count = options.path ? options.path.length - 1 : max(2, ceil(l * 3.1));
    const xvals = [-1, -0.94, -0.83, -0.69, -0.38, -0.08, 0.2, 0.58, 0.81, 0.94, 1];
    const V = [],
      U = [],
      C = [],
      I = [];
    const m = xvals.length;
    const fray = options.fray ?? 1;
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        [d, h] = options.path?.[i] ?? [t * l, 0];
      const ends = i === 0 || i === count;
      const side = sin(d * 0.88) * 0.026 * fray;
      for (let j = 0; j < m; j++) {
        const b = xvals[j];
        const edge = abs(b) > 0.99;
        const tear = edge && !ends ? R() ** 7 * 0.46 * fray : 0;
        const hem = options.torn && i === count ? R(0.12, 1.31) * fray : 0;
        const wear = 0.33 * sin(3.55 * b + d * 0.13) ** 4 + 0.21 * R();
        const high = (options.lift ?? 0.033) + h + (fray ? 0.013 * R() : 0);
        V.push(b * (width * 0.5 - tear) + side, high, d - hem);
        const off = edge ? (Math.sign(b) * tear) / width : 0;
        const along = Math.abs(v - z) > Math.abs(u - x);
        const coordinate = along ? p.z + z + (d - hem) * cos(a) : p.x + x + (d - hem) * sin(a);
        U.push(0.5 + 0.5 * b - off, -coordinate / (width * 1.48));
        const tone = (edge ? 0.68 : 1) * (1 - wear * 0.54);
        C.push(tone, tone * (1 + wear), tone * (1 + wear));
        const k = i * m + j;
        if (j && i) I.push(k - m - 1, k - 1, k, k - m - 1, k, k - m);
      }
    }
    const g = surface(V, I, U);
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const carpet = new T.Mesh(g, mat);
    carpet.name = p.stop + ' · runner';
    carpet.position.set(p.x + x, p.y, p.z + z);
    carpet.rotation.y = a;
    carpet.receiveShadow = true;
    w.g.add(carpet);
    return carpet;
  }
  return { weave, mat };
}

export function paths(s, p) {
  const run = (x, z, X, Z, width, o) => s.weave(p, x, z, X, Z, width, o);
  const along = (a, b, w = 6, x = 0, o) => run(x, a, x, b, w, o);
  const across = (a, b, w = 4, z = 0) => run(a, z, b, z, w);
  switch (p.role) {
    case 'entry':
    case 'sentries':
    case 'nave':
      along(-14, 14);
      break;
    case 'seat':
      along(-20.9, 31);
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
      along(-27, 19.65, 4.2, 0, { torn: true });
      along(9, 27, 4, 13.35, { torn: false });
      break;
    case 'chantry':
      across(-6, 9, 2.6);
      break;
    case 'fan':
      for (const d of [-1, 1]) {
        across(7.55 * d, 26 * d);
        along(7.55 * d, 26 * d, 4);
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
      along(12, 29);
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
