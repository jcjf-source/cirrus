// The masons build up from the same edge that constrains a pair of boots.
// Arcade pillars and lanterns stay outside the useful width of each road.
import { T, TAU, cyl, cone, box, tor, sph } from './gfx.js';
import { Kit, lathe, place } from './props.js';
import { facadeMat } from './hours/carve.js';
import { Land, cliff } from './land.js';
import { put, floor, crossing } from './terrace_parts.js';
import { cast, bronze, gilt, gold, slate } from './clockwork.js';

const { abs, PI, hypot, sin, cos, max } = Math;
const pale = [0xb9ab92, 0xf3e8d3], stone = [0x9a8c76, 0xdfd3bc], shadow = [0x6f6455, 0xb5a68e];
const face = [PI / 2, 0, 0];

function block(K, width, height, y, colour, depth = width) {
  K.add(box(width, height, depth), colour, { p: [0, y, 0], tex: ['vein'] });
}

export function plinth(K, y = 0, r = 1) {
  for (const [b, h, u, c] of [[1.94, .23, .105, stone], [1.71, .135, .27, gilt], [1.53, .75, .695, slate],
    [1.57, .09, .75, bronze], [1.74, .165, 1.13, gold], [1.93, .22, 1.29, pale]]) block(K, b * r, h * r, y + u * r, c);
}

export function pillar(height, width = .83) {
  const K = new Kit();
  plinth(K, 0, width);
  const l = height - width * 2.13, foot = 1.38 * width;
  K.add(cyl(width * .51, width * .67, l, 14), pale, { p: [0, foot + .5 * l, 0], tex: ['vein'] });
  for (let i = 0; i < 10; i++) {
    const a = TAU * i / 10;
    K.add(cyl(.059 * width, .073 * width, l, 5), stone, {
      p: [sin(a) * width * .596, foot + .5 * l, cos(a) * width * .596],
      r: [-.16 * width * cos(a) / l, 0, .16 * width * sin(a) / l],
    });
  }
  for (const [h, r, c] of [[0, .76, bronze], [.062, .7, gilt], [.832, .603, stone], [.915, .59, gilt], [1, .647, bronze]]) {
    K.add(cyl(width * r, width * r, width * .14, 14), c, { p: [0, foot + h * l, 0] });
  }
  K.add(cyl(width * .93, width * .58, width * .46, 12), pale, { p: [0, height - width * .49, 0], tex: ['worn'] });
  block(K, width * 1.77, width * .107, height - width * .27, bronze);
  block(K, width * 1.97, width * .25, height - width * .125, pale);
  return K;
}

export function spire(height, ring = true) {
  const K = new Kit();
  const k = height / 7;
  plinth(K);
  const h = height - 2.4;
  K.add(cyl(.64, .98, h, 4), slate, { p: [0, 1.4 + h * .5, 0], r: [0, PI / 4, 0], tex: ['vein', 3] });
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2;
    K.add(box(.115, h - .21, .09), bronze,
      { p: [sin(a) * .581, 1.4 + h * .5, cos(a) * .581], r: [-.24 * cos(a) / h, 0, .24 * sin(a) / h] });
  }
  for (const [q, w] of [[0, 1.49], [.1, 1.42], [.825, 1.14], [.95, 1.05], [1, 1.07]])
    block(K, w, .11, 1.41 + h * q, q === .825 ? bronze : gold);
  K.add(cone(.76, 1.26, 4), gilt, { p: [0, height - .31, 0], r: [0, PI / 4, 0] });
  if (ring) {
    K.add(tor(1.24 * k, .091, 28), gilt, { p: [0, height * .61, 0], r: [1.17, .41, 0] });
    K.add(sph(.229, 9), gold, { p: [1.135 * k, height * .61 + .42 * k, -.195 * k] });
  }
  return K;
}

// The arch springs from the capital. Thin recessed bands run round it
// and below the keystone, which also carries the pendulum's pivot.
export function arch(r, h, colour = pale) {
  const K = new Kit(), q = pillar(h, r > 5 ? 1.08 : .89);
  for (const s of [-1, 1]) {
    K.put(q, place(r * s, 0, 0));
    K.add(cone(.39, 1.72, 6), gilt, { p: [s * (r + .67), h + .78, 0] });
  }
  K.add(new T.TorusGeometry(r, .51, 8, 36, PI), colour, { p: [0, h, 0], s: [1, 1, 1.44], tex: ['ashlar', 4] });
  for (const [shift, tube, c] of [[.5, .092, gilt], [-.38, .09, bronze], [-.63, .073, gilt]]) {
    K.add(new T.TorusGeometry(r + shift, tube, 6, 36, PI), c, { p: [0, h, .38] });
  }
  for (let i = 1; i < 18; i++) {
    const a = PI * i / 18;
    K.add(box(1.056, i === 9 ? .74 : .094, 1.24), i % 3 === 0 ? gilt : stone,
      { p: [cos(a) * r, h + sin(a) * r, 0], r: [0, 0, a] });
  }
  K.add(box(1.04, 1.49, 1.4), bronze, { p: [0, h + r, 0] });
  K.add(sph(.51, 12), gold, { p: [0, h + r, .53] });
  return K;
}

function baluster() {
  const K = new Kit();
  K.add(lathe([[.107, 0], [.107, .093], [.081, .135], [.12, .27], [.063, .46], [.09, .61], [.127, .67]], 6), pale);
  return K;
}

export function rail(K, length, bal, high = 1) {
  const n = Math.max(1, Math.round(length / .57));
  for (let i = 0; i < n; i++) K.put(bal, place(((i + .5) / n - .5) * length, .22, 0, 0, [1, high, 1]));
  for (const [h, u, d, c] of [[.225, .112, .47, stone], [.163, .2 + .73 * high, .39, pale], [.044, .2 + .83 * high, .13, gilt]])
    block(K, length + .023, h, u, c, d);
}

function buttress() {
  const K = new Kit();
  for (const [r, h, y, c] of [[.65, .19, .09, cast], [.53, .91, .605, stone], [.61, .11, 1.04, gilt], [.75, .16, 1.186, pale]])
    block(K, r, h, y, c);
  K.add(cyl(.37, .53, 5.25, 7), shadow, { p: [0, -2.73, 0], tex: ['ashlar'] });
  K.add(cone(.45, 1.53, 7), cast, { p: [0, -6.1, 0], r: [PI, 0, 0] });
  return K;
}

export function lamp(w, x, y, z, scale = 1) {
  const K = new Kit(), G = new Kit();
  block(K, .58, .12, .065, gilt);
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6;
    K.add(cyl(.034, .046, 1.19, 5), bronze, { p: [sin(a) * .325, .67, cos(a) * .325] });
  }
  for (const v of [.21, .39, 1.14, 1.25]) K.add(tor(.321, .05, 8), gilt, { p: [0, v, 0], r: face });
  K.add(cone(.446, .47, 6), cast, { p: [0, 1.5, 0] });
  K.add(sph(.094, 8), gold, { p: [0, 1.79, 0] });
  G.add(cyl(.22, .246, .88, 6), [0xffa820, 0xffebaf], { p: [0, .732, 0] });
  put(w, K, x, y, z).scale.setScalar(scale);
  put(w, G, x, y, z, 0, false, w.glow).scale.setScalar(scale);
  w.halos.push([x, y + .81 * scale, z, 1.95 * scale, 0xffb33c]);
}

export function architecture(w) {
  const bal = baluster(), pier = buttress();
  const rock = new T.Color(w.pal.rock[0]), sand = new T.Color(w.pal.rock[1]), grass = new T.Color(0x726242);
  // bare: without its rail, for a floor that brings its own
  function edge(p, idx, bare) {
    const K = new Kit(), L = new Land(), { rad, E } = p.out;
    cliff(L, { edge: a => rad(a) - .37, ns: 7.9 * idx, depth: .92 + p.r / 30,
      seg: 74, at: [0, -2.18, 0], grass, r0: rock, r1: sand });
    const crag = new T.Mesh(L.build(), w.ground);
    crag.position.set(p.x, 0, p.z); crag.receiveShadow = true;
    w.g.add(crag);
    let since = 50;
    for (const { A, B, way, i, n, mid } of E) {
      const l = hypot(A.x - B.x, A.z - B.z), section = new Kit();
      if (l < .001) continue;
      block(section, l + .13, 3.28, -1.74, shadow, 1.41);
      block(section, l + .09, .48, -.26, stone, 1.98);
      block(section, l + .09, .21, -.31, bronze, 2.04);
      block(section, l + .16, .23, -2.35, cast, 1.66);
      if (!way && !bare && l > .08) {
        rail(section, l, bal, cos(mid) > .5 ? .74 : 1);
        if (since > 3.2 || E.at(i - 1).way) {
          K.put(pier, place(A.x, 0, A.z, n));
          since = 0;
        }
        if (E[(i + 1) % E.length].way) K.put(pier, place(B.x, 0, B.z, n));
      }
      since += l;
      K.put(section, place((A.x + B.x) / 2, 0, (A.z + B.z) / 2, n));
    }
    put(w, K, p.x, 0, p.z, 0, true, facadeMat());
  }
  // bare: the floor alone, for a crossing that brings its own masonry
  function bridge(b, mat, bare) {
    const { x, z, length, a, at, start, end } = crossing(w, b);
    const d = length / 2 + .13, r = b.w + .17, K = new Kit();
    block(K, 2 * r, .49, -.26, stone, d * 2);
    block(K, 2 * r + .17, .14, -.39, cast, d * 2);
    const pts = [[-r, d], [r, d], [r, -d], [-r, -d]].map(([u, v]) =>
      [cos(a) * u + sin(a) * v, -sin(a) * u + cos(a) * v, .009, [.99, .97, .92]]);
    floor(w, { x, z }, mat, [pts], 9.6, .009);
    if (bare) return;
    const spans = max(1, Math.round(length / 9)), bay = length / spans;
    for (const s of [-1, 1]) {
      const u = s * (r - .1), side = new Kit();
      rail(side, length, bal);
      for (const [x, width, c] of [[.47, .22, slate], [.66, .091, gilt], [.75, .047, bronze]])
        side.add(box(length, .043, width), c, { p: [0, .013, -x * s] });
      // Extend to deep foundations on both banks. The opening below the
      // paving carries load to the piers, leaving sky visible between.
      for (let j = 0; j <= spans; j++) {
        const q = -length * .5 + j * bay;
        side.put(pier, place(q, 0, 0));
        if (j < spans) {
          const h = bay / 2;
          side.add(new T.TorusGeometry(h, .43, 7, 18, PI), stone,
            { p: [q + h, -h - .33, 0], tex: ['ashlar', 2] });
          side.add(new T.TorusGeometry(h - .42, .09, 5, 16, PI), bronze, { p: [q + h, -h - .33, 0] });
        }
      }
      K.put(side, place(u, 0, 0, PI / 2));
      if (length > 5.9) for (const v of [start, end]) {
        const [X, Z] = at(u, v);
        lamp(w, X, 1.26, Z, .93);
      }
    }
    put(w, K, x, 0, z, a, true, facadeMat());
  }
  return { edge, bridge };
}
