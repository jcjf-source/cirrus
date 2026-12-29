// Cold, broken ranges outside the openwork. The ridges stay in world
// space, so a merlon and a summit separate as you pass an arch.
import { T, TAU, noise, rng, cyl, cone } from '../gfx.js';
import { Kit, place, hero } from '../props.js';
import { shafts } from '../sky.js';
import { BOTH, SLATE, LEAD, ASH, PALE, arch, needle, stone, rod } from './stone.js';

const { abs, sin, cos, PI, pow, max, min } = Math;
const rock = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });

function ridge(w, far) {
  const n = far ? 644 : 884,
    m = far ? 6 : 12,
    offset = far ? 77 : 4;
  const P = [],
    I = [],
    C = [];
  for (let j = 0; j <= m; j++) {
    const t = j / m;
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n;
      const f = (k, b = 0) => noise(sin(a) * k + offset + b, cos(a) * k + 111 + b);
      const strata = (k, b = 0) => 1 - abs(2 * f(k, b) - 1);
      // Vary the skyline at three different wavelengths, then cut
      // deep-sided runnels down the same faces as the summit fractures.
      const peak = 12 + 44 * pow(strata(4), 3.3) + 26 * pow(strata(12), 2.7) + 10 * f(29) + 6 * f(74);
      const h = peak * (far ? 1.09 : 0.83) - 18;
      const gully = strata(23, j * 0.057);
      const r = (far ? 68 : 0) + 37 * t + f(4) * 22 + 9 * f(21) + 8 * (gully - 0.5) * sin(PI * t);
      const u = a + 0.01 * sin(a * 12 + t * 3) + 0.003 * noise(i * 12, t * 37);
      const edge = (abs(sin(u)) ** 4 + abs(cos(u)) ** 4) ** -0.25;
      const x = (168 + r) * sin(u) * edge,
        z = (255 + r) * cos(u) * edge;
      const y =
        -43 + (h + 43) * t + sin(PI * t) * ((gully - 0.54) * 19 + f(8, j * 0.19) * 9) + 3 * (f(65, j * 0.7) - 0.5);
      P.push(x, y, z);
      if (j) {
        const b = i + j * n,
          c = j * n + ((i + 1) % n);
        if ((i + j) % 2) I.push(b - n, c - n, b, b, c - n, c);
        else I.push(b - n, c - n, c, b - n, c, b);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  const slope = new T.Vector3(),
    sun = new T.Vector3(-0.77, 0.71, -0.3).normalize();
  const dark = new T.Color(0x313743),
    snow = new T.Color(0xe6e6d8);
  const col = new T.Color(),
    face = g.toNonIndexed();
  for (let i = 0; i < I.length; i += 3) {
    a.fromArray(P, 3 * I[i]);
    b.fromArray(P, 3 * I[i + 1]);
    c.fromArray(P, 3 * I[i + 2]);
    slope.crossVectors(b.sub(a), c.sub(a)).normalize();
    if (slope.dot(a) > 0) slope.negate();
    const light = 0.68 + max(-0.16, slope.dot(sun)) * 0.72;
    for (let q = 0; q < 3; q++) {
      const [x, y, z] = P.slice(3 * I[i + q], 3 * I[i + q] + 3);
      const dust = min(
        1,
        max(0, 0.025 * (y - 29) + 0.86 * (slope.y - 0.23) + 0.56 * (noise(x * 0.23, z * 0.23) - 0.48))
      );
      col.copy(dark).lerp(snow, dust).multiplyScalar(light);
      C.push(col.r, col.g, col.b);
    }
  }
  face.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  const mesh = new T.Mesh(face, rock);
  mesh.name = far ? 'The high pass' : 'Ice and scree';
  w.g.add(mesh);
}

function spire() {
  const k = new Kit();
  k.add(cyl(4.2, 7.3, 32, 8), LEAD, { p: [0, -16, 0], tex: ['blocks'] });
  k.add(cyl(4.23, 4.4, 18, 8), SLATE, { p: [0, 8.7, 0], tex: ['blocks'] });
  for (const y of [-5, 0, 1, 9.84, 17.75]) k.add(cyl(4.75, 4.56, 0.44, 8), ASH, { p: [0, y, 0] });
  k.add(cone(4.49, 12, 8), LEAD, { p: [0, 24, 0], tex: ['tile'] });
  needle(k, 0, 28.17, 0, 0.684, 5.14);
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4;
    k.add(cyl(0.38, 0.952, 34, 6, true), SLATE, { p: [4.4 * sin(a), -1.77, 4.4 * cos(a)] });
    const x = 4.14 * sin(a),
      z = 4.14 * cos(a);
    needle(k, x, 15.26, z, 0.763, 7.842, ASH);
    const b = a + PI * 0.125;
    stone(k, sin(b) * 3.975, 13.6, cos(b) * 3.975, 1.07, 5.899, 0.077, LEAD, b);
    rod(k, [x, 11.34, z], [x * 1.79, 2.467, z * 1.79], 0.28, ASH, 0.76);
  }
  return k;
}

function viaduct() {
  const k = new Kit();
  arch(k, 0, -13.2, 0, 10, 11.4, 1.408, SLATE, 1.833, 9);
  arch(k, 0, -13.2, 1.654, 10.15, 11.313, 0.264, PALE, 0.316, 8);
  stone(k, 0, -1.31, 0, 24, 2, 4.04, SLATE, 0, 'blocks');
  stone(k, 0, -0.25, 0, 24, 0.31, 4.28, ASH);
  for (const d of BOTH) {
    stone(k, d * 11.263, -15, 0, 2.226, 31, 4.52, LEAD, 0, 'blocks');
    for (let i = 0; i < 7; i++) stone(k, d * (i + 0.5) * 1.7, 0.532, 0, 0.49, 1.374, 3.43, SLATE);
  }
  return k;
}

export function horizon(s) {
  const R = rng(871),
    { w } = s;
  ridge(w, false);
  ridge(w, true);
  const city = (x, z, a, count, h, scale) => {
    const at = t => [x + cos(a) * t * scale, h, z - sin(a) * t * scale];
    for (let i = 0; i <= count; i++) {
      const t = (i - count / 2) * 24;
      if (i < count) s.repeat('Old aqueduct', viaduct, place(...at(t + 12), a, scale), { cast: false, cut: 0.32 });
      const [u, , v] = at(t);
      if (i === 0 || i === count || R() < 0.38)
        s.repeat('Praetorian spires', spire, place(u, h - 4, v, a, scale * R(0.61, 1.27)), { cast: false, cut: 0.36 });
    }
  };
  for (const side of BOTH) {
    for (const z of [-177, -67, 39, 158]) city(side * R(147, 164), z, (PI * side) / 2, 4, R(-14, 1), R(0.77, 1.1));
    for (const d of BOTH) city(side * 71, d * R(228, 242), 0, 5, R(-9, 2), R(0.85, 1.2));
    for (const z of [-121, -45, 37, 122, 185])
      s.repeat('Praetorian spires', spire, place(R(106, 136) * side, R(-18, -5), z, R(PI), R(0.57, 1.312)), {
        cast: false,
        cut: 0.36,
      });
  }
  // Beams enter on the same diagonal as the late sun.
  const light = [];
  for (const p of w.lay.P) {
    if (!p.main && !['nave', 'entry', 'sentries'].includes(p.role)) continue;
    for (let j = 0; j < 4; j++) {
      const x = p.x + R(-14, 8),
        z = p.z + R(-12, 14);
      light.push([x, -2.69 + p.y, z, R(1.44, 4.5), x - 14.27, p.y + 15, z - 8.1, R(0.086, 0.265)]);
    }
  }
  w.g.add(shafts(light, new T.Color(0xffedc5), w.time, hero));
}
