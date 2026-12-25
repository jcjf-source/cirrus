// Sculpts smooth models from blended distance fields and packs them into js/mesh/*.js.
// A model is a list of parts. Each part is meshed on its own, so hard edges between parts (armour over skin) stay crisp.
//
//   import { sculpt, sphere, ell, cap, box, tor, cyl, poly, field } from './sculpt.mjs';
//   sculpt('wisp', [
//     { cell: 0.02, tris: 900, prims: [sphere(0.3, { color: 0xffffff }), cap([0,0,0], [0,0.5,0], 0.2, 0.05, { color: [0x8888ff, 0xffffff], k: 0.1 })] },
//   ]);
//
// Options on every shape:
//   p, r      position and XYZ Euler rotation
//   color     a hex, or [bottom, top] for a gradient along the shape's own Y
//   k         how softly it melts into what came before in the part (0 = a plain union)
//   sub       carve it away instead
//   mirror    also at -x (a bone given as [right, left] follows the side)
//   bone      index of the bone it follows, for skinned models
//   disp      (x, y, z) => extra thickness, in the shape's own space, for folds, grooves and feathers
//   tint      (x, y, z) => multiplier or [r, g, b] multiplier on the colour, in model space
//   metal     0..1, how much it shines like metal (0.5 is chainmail), for charMat's `armour`
//   uv        (x, y, z) => [u, v], a place in the engravings of js/filigree.js; (0, 0) is blank
// Options on every part: cell (sampling step), tris (budget after simplifying), ao (0..1), seam (width of colour blending),
//   normal (x, y, z, n) => a softer normal, for faces,
//   wear (0..1) how far convex edges of metal are rubbed bright,
//   skin (x, y, z) => { bone: weight } instead of the per-shape bones, line: false to leave the part out of the outline
// place(frame, prims) moves shapes into a frame { o, x, y, z }; solid(prims) is their combined distance function.
// A part can also be { mesh: { p, n, c, j, w, i } }: a surface you built yourself (thin things like feathers and cloth), added as it is.
//   line: false   leave this part out of the outline (parts are reordered; the packed model gets `line`, how many indices to outline)
//   keep(p, n)    drop surface you will never see, before simplifying: return false for it
// A part may also be { raw: mesh }, a finished mesh in the shape build() returns, for tubes and sheets made by hand.
// Options on every part: cell (sampling step), tris (budget after simplifying), ao (0..1), seam (width of colour blending)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MeshoptSimplifier } from 'meshoptimizer';

const { hypot, max, min, abs, sqrt, exp, cos, sin } = Math;
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255].map((v) => lin(v / 255));

function prim(f, half, o = {}) {
  const { p = [0, 0, 0], r = [0, 0, 0], color = 0xffffff, k = 0, sub = false, mirror = false, bone = 0, disp, tint, metal = 0, uv } = o;
  const [a, b, c] = [cos(r[0]), cos(r[1]), cos(r[2])],
    [d, e, g] = [sin(r[0]), sin(r[1]), sin(r[2])];
  // rows of the XYZ Euler rotation, applied transposed to bring a point into the shape's own space
  const m = [b * c, -b * g, e, a * g + d * c * e, a * c - d * g * e, -d * b, d * g - a * c * e, d * c + a * g * e, a * b];
  const cols = (Array.isArray(color) ? color : [color, color]).map(rgb);
  const local = (x, y, z) => {
    x -= p[0];
    y -= p[1];
    z -= p[2];
    return [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
  };
  const dist = (x, y, z) => {
    const q = local(mirror ? abs(x) : x, y, z);
    return f(q[0], q[1], q[2]) - (disp ? disp(q[0], q[1], q[2]) : 0);
  };
  const colour = (x, y, z) => {
    const q = local(mirror ? abs(x) : x, y, z),
      u = max(0, min(1, (q[1] - half[0]) / (half[1] - half[0] || 1))),
      out = [0, 1, 2].map((i) => cols[0][i] + (cols[1][i] - cols[0][i]) * u);
    if (tint) {
      const t = tint(x, y, z);
      for (let i = 0; i < 3; i++) out[i] *= Array.isArray(t) ? t[i] : t;
    }
    return out;
  };
  return { dist, colour, k, sub, metal, uv, bone: (x) => (Array.isArray(bone) ? bone[mirror && x < 0 ? 1 : 0] : bone) };
}

export const sphere = (r, o) => prim((x, y, z) => hypot(x, y, z) - r, [-r, r], o);
// ellipsoid with half-axes a, b, c
export const ell = (a, b, c, o) =>
  prim(
    (x, y, z) => {
      const k0 = hypot(x / a, y / b, z / c),
        k1 = hypot(x / (a * a), y / (b * b), z / (c * c));
      return k1 < 1e-9 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1;
    },
    [-b, b],
    o,
  );
// tapered capsule from A (radius ra) to B (radius rb); its gradient runs A to B
export const cap = (A, B, ra, rb, o = {}) => {
  const d = [0, 1, 2].map((i) => B[i] - A[i]),
    l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2,
    f = (x, y, z) => {
      const px = x - A[0],
        py = y - A[1],
        pz = z - A[2],
        t = max(0, min(1, (px * d[0] + py * d[1] + pz * d[2]) / l2));
      return hypot(px - d[0] * t, py - d[1] * t, pz - d[2] * t) - (ra + (rb - ra) * t);
    },
    s = prim(f, [0, 1], o);
  if (Array.isArray(o.color) && !o.p && !o.r) {
    const c = o.color.map(rgb);
    s.colour = (x, y, z) => {
      const X = o.mirror ? abs(x) : x,
        t = max(0, min(1, ((X - A[0]) * d[0] + (y - A[1]) * d[1] + (z - A[2]) * d[2]) / l2)),
        m = o.tint ? o.tint(x, y, z) : 1;
      return [0, 1, 2].map((i) => (c[0][i] + (c[1][i] - c[0][i]) * t) * (Array.isArray(m) ? m[i] : m));
    };
  }
  return s;
};
// box of full size w, h, d with rounded edges
export const box = (w, h, d, round = 0.01, o) =>
  prim(
    (x, y, z) => {
      const a = abs(x) - w / 2 + round,
        b = abs(y) - h / 2 + round,
        c = abs(z) - d / 2 + round;
      return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - round;
    },
    [-h / 2, h / 2],
    o,
  );
// ring lying flat, around Y
export const tor = (R, r, o) => prim((x, y, z) => hypot(hypot(x, z) - R, y) - r, [-r, r], o);
// cylinder or cone frustum along Y: radius ra at the bottom, rb at the top
export const cyl = (ra, rb, h, round = 0.01, o) =>
  prim(
    (x, y, z) => {
      const q = hypot(x, z),
        t = max(0, min(1, y / h + 0.5)),
        sl = (rb - ra) / h,
        a = (q - (ra + (rb - ra) * t) + round) / sqrt(1 + sl * sl),
        b = abs(y) - h / 2 + round;
      return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - round;
    },
    [-h / 2, h / 2],
    o,
  );
// a flat outline [[x, y], ...] given thickness along Z. bevel > 0 thins it towards its edges, like a blade or a feather
export const poly = (pts, depth, round = 0.005, bevel = 0, o) => {
  const ys = pts.map((q) => q[1]);
  return prim(
    (x, y, z) => {
      let d = Infinity,
        inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i],
          [bx, by] = pts[j],
          ex = bx - ax,
          ey = by - ay,
          t = max(0, min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey))),
          q = hypot(x - ax - ex * t, y - ay - ey * t);
        if (q < d) d = q;
        if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) inside = !inside;
      }
      if (inside) d = -d;
      const th = bevel ? (depth / 2) * min(1, max(0, -d) / bevel) : depth / 2,
        a = d + round,
        b = (abs(z) - th + round) * (bevel ? 1 / sqrt(1 + (depth / 2 / bevel) ** 2) : 1);
      return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - round;
    },
    [min(...ys), max(...ys)],
    o,
  );
};
// any distance function of your own; range is [low, high] in Y for the gradient
export const field = (f, range = [0, 1], o) => prim(f, range, o);

const melt = (a, b, k) => {
  if (k <= 0) return min(a, b);
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - (h * h * k) / 4;
};
export function eval1(P, x, y, z) {
  let d = 1e3;
  for (const q of P) {
    const e = q.dist(x, y, z);
    d = q.sub ? -melt(-d, e, q.k) : melt(d, e, q.k);
  }
  return d;
}

// shapes written in a local frame: o is its origin, x y z its axes (they may mirror)
export const place = (F, prims) =>
  prims.map((q) => {
    const to = (f) => (x, y, z) => {
      const a = x - F.o[0],
        b = y - F.o[1],
        c = z - F.o[2];
      return f(a * F.x[0] + b * F.x[1] + c * F.x[2], a * F.y[0] + b * F.y[1] + c * F.y[2], a * F.z[0] + b * F.z[1] + c * F.z[2]);
    };
    return { ...q, dist: to(q.dist), colour: to(q.colour), uv: q.uv && to(q.uv) };
  });
export const solid = (prims) => (x, y, z) => eval1(prims, x, y, z);

export function meshPart(part, all) {
  const { prims: P, cell: c = 0.02, tris = 1500, ao = 0.75, seam = 0.012 } = part,
    F = (x, y, z) => eval1(P, x, y, z);
  // find the shape: walk outwards on a coarse grid, then sample finely only near the surface
  const B = 8,
    bs = c * B,
    span = part.span ?? 4,
    n = Math.ceil(span / bs),
    ctr = part.center ?? [0, 0, 0],
    blocks = new Map(),
    slack = bs * 0.9 + max(0, ...P.map((q) => q.k)) + (part.slack ?? 0.03);
  for (let i = -n; i < n; i++)
    for (let j = -n; j < n; j++)
      for (let k = -n; k < n; k++)
        if (abs(F(ctr[0] + (i + 0.5) * bs, ctr[1] + (j + 0.5) * bs, ctr[2] + (k + 0.5) * bs)) < slack) blocks.set(`${i},${j},${k}`, [i, j, k]);
  const vals = new Map(),
    key = (i, j, k) => (i + 4096) * 67108864 + (j + 4096) * 8192 + (k + 4096),
    at = (i, j, k) => {
      const q = key(i, j, k);
      let v = vals.get(q);
      if (v === undefined) vals.set(q, (v = F(ctr[0] + i * c, ctr[1] + j * c, ctr[2] + k * c)));
      return v;
    };
  const vid = new Map(),
    pos = [],
    idx = [];
  const vert = (i, j, k) => {
    const q = key(i, j, k);
    let v = vid.get(q);
    if (v !== undefined) return v;
    let sx = 0,
      sy = 0,
      sz = 0,
      m = 0;
    const g = [];
    for (let a = 0; a < 8; a++) g.push(at(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2)));
    for (let a = 0; a < 8; a++)
      for (const bit of [1, 2, 4])
        if (!(a & bit)) {
          const b = a | bit;
          if (g[a] < 0 !== g[b] < 0) {
            const t = g[a] / (g[a] - g[b]);
            sx += (a & 1) + (bit === 1 ? t : 0);
            sy += ((a >> 1) & 1) + (bit === 2 ? t : 0);
            sz += (a >> 2) + (bit === 4 ? t : 0);
            m++;
          }
        }
    v = pos.length / 3;
    vid.set(q, v);
    pos.push(ctr[0] + (i + sx / m) * c, ctr[1] + (j + sy / m) * c, ctr[2] + (k + sz / m) * c);
    return v;
  };
  for (const [bi, bj, bk] of blocks.values())
    for (let i = bi * B; i < bi * B + B; i++)
      for (let j = bj * B; j < bj * B + B; j++)
        for (let k = bk * B; k < bk * B + B; k++) {
          const v = at(i, j, k) < 0;
          const quad = (w, a, b, d, e) => {
            if (v === w < 0) return;
            if (v) idx.push(a, b, d, a, d, e);
            else idx.push(a, d, b, a, e, d);
          };
          quad(at(i + 1, j, k), vert2(i, j - 1, k - 1), vert2(i, j, k - 1), vert2(i, j, k), vert2(i, j - 1, k));
          quad(at(i, j + 1, k), vert2(i - 1, j, k - 1), vert2(i - 1, j, k), vert2(i, j, k), vert2(i, j, k - 1));
          quad(at(i, j, k + 1), vert2(i - 1, j - 1, k), vert2(i, j - 1, k), vert2(i, j, k), vert2(i - 1, j, k));
        }
  // resolve the vertices only for quads that exist
  function vert2(i, j, k) {
    return [i, j, k];
  }
  let I = new Uint32Array(idx.map((q) => vert(...q)));
  const grad = (x, y, z, e = c * 0.5) => {
    const a = F(x + e, y, z) - F(x - e, y, z),
      b = F(x, y + e, z) - F(x, y - e, z),
      d = F(x, y, z + e) - F(x, y, z - e),
      l = hypot(a, b, d) || 1;
    return [a / l, b / l, d / l];
  };
  const V = new Float32Array(pos),
    N0 = new Float32Array(V.length);
  for (let i = 0; i < V.length; i += 3) {
    // pull each vertex onto the true surface, then read the slope there
    let g = grad(V[i], V[i + 1], V[i + 2]);
    const d = max(-c, min(c, F(V[i], V[i + 1], V[i + 2])));
    for (let a = 0; a < 3; a++) V[i + a] -= g[a] * d * 0.9;
    g = grad(V[i], V[i + 1], V[i + 2]);
    N0.set(g, i);
  }
  if (part.keep) {
    const ok = (v) => part.keep([V[v * 3], V[v * 3 + 1], V[v * 3 + 2]], [N0[v * 3], N0[v * 3 + 1], N0[v * 3 + 2]]);
    I = I.filter((_, i) => ok(I[i - (i % 3)]) || ok(I[i - (i % 3) + 1]) || ok(I[i - (i % 3) + 2]));
  }
  let J = I;
  if (I.length / 3 > tris) J = MeshoptSimplifier.simplifyWithAttributes(I, V, 3, N0, 3, [0.35, 0.35, 0.35], null, tris * 3, 0.2, [])[0];
  const map = new Map(),
    out = { p: [], n: [], c: [], m: [], j: [], w: [], i: [] };
  for (const v of J) {
    let u = map.get(v);
    if (u === undefined) {
      map.set(v, (u = map.size));
      const x = V[v * 3],
        y = V[v * 3 + 1],
        z = V[v * 3 + 2],
        nx = N0[v * 3],
        ny = N0[v * 3 + 1],
        nz = N0[v * 3 + 2];
      out.p.push(x, y, z);
      if (part.normal) {
        const m = part.normal(x, y, z, [nx, ny, nz]),
          l = hypot(...m) || 1;
        out.n.push(m[0] / l, m[1] / l, m[2] / l);
      } else out.n.push(nx, ny, nz);
      const solid = P.filter((q) => !q.sub),
        ds = solid.map((q) => q.dist(x, y, z)),
        lo = min(...ds),
        W = ds.map((d) => exp(-(d - lo) / seam)),
        S = W.reduce((a, b) => a + b, 0),
        col = [0, 0, 0],
        bw = {};
      solid.forEach((q, i) => {
        const w = W[i] / S;
        if (w > 0.004) q.colour(x, y, z).forEach((h, a) => (col[a] += h * w));
        const s = exp(-(ds[i] - lo) / (part.soft ?? 0.045)),
          b = q.bone(x);
        bw[b] = max(bw[b] || 0, s);
      });
      const top1 = solid[ds.indexOf(lo)],
        uv = top1.uv?.(x, y, z) ?? [0, 0];
      out.m.push(uv[0], uv[1], top1.metal);
      if (part.wear && top1.metal) {
        // a corner is where going in does not take you as deep as it should
        const h = 0.009,
          e = max(0, min(1, (1 + F(x - nx * h, y - ny * h, z - nz * h) / h) * 3)) * part.wear;
        for (let a = 0; a < 3; a++) col[a] = col[a] * (1 + 1.6 * e) + 0.05 * e;
      }
      // shade the creases: how close is other surface along the way out?
      let occ = 0,
        f = 1;
      for (let s = 1; s <= 5; s++) {
        const h = 0.012 + s * s * (part.reach ?? 0.007);
        occ += max(0, h - all(x + nx * h, y + ny * h, z + nz * h)) * f * (0.05 / h);
        f *= 0.8;
      }
      const sh = max(0.25, 1 - occ * 9 * ao);
      out.c.push(col[0] * sh, col[1] * sh ** 1.12, col[2] * sh ** 0.92);
      if (part.skin) for (const b of Object.keys(bw)) delete bw[b];
      if (part.skin) Object.assign(bw, part.skin(x, y, z));
      const top = Object.entries(bw)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4),
        t = top.reduce((a, b) => a + b[1], 0);
      for (let a = 0; a < 4; a++) {
        out.j.push(top[a] ? +top[a][0] : 0);
        out.w.push(top[a] ? top[a][1] / t : 0);
      }
    }
    out.i.push(u);
  }
  return out;
}

export function build(parts) {
  const all = (x, y, z) => {
    let d = 1e3;
    for (const p of parts) if (!p.ghost && p.prims) d = min(d, eval1(p.prims, x, y, z));
    return d;
  };
  const M = { p: [], n: [], c: [], m: [], j: [], w: [], i: [] };
  const order = [...parts.filter((q) => q.line !== false), ...parts.filter((q) => q.line === false)];
  order.forEach((part, i) => {
    if (part.line === false) M.line ??= M.i.length;
    const m = part.mesh ?? part.raw ?? meshPart(part, all),
      base = M.p.length / 3;
    if (!m.i.length) console.warn(`part ${i} is empty: raise span, or lower cell`);
    for (const k of ['p', 'n', 'c', 'j', 'w']) for (const v of m[k]) M[k].push(v);
    for (let v = 0; v < m.p.length; v++) M.m.push(m.m?.[v] ?? 0);
    for (const v of m.i) M.i.push(v + base);
  });
  return M;
}

export function pack(M, skinned) {
  const nv = M.p.length / 3,
    lo = [0, 1, 2].map((a) => M.p.reduce((m, v, i) => (i % 3 === a ? min(m, v) : m), 1e9)),
    hi = [0, 1, 2].map((a) => M.p.reduce((m, v, i) => (i % 3 === a ? max(m, v) : m), -1e9)),
    P = new Uint16Array(M.p.map((v, i) => Math.round(((v - lo[i % 3]) / (hi[i % 3] - lo[i % 3] || 1)) * 65535))),
    N = new Int8Array(M.n.map((v) => Math.round(v * 127))),
    C = new Uint8Array(M.c.map((v) => Math.round(sqrt(max(0, min(1, v))) * 255))),
    I = nv < 65536 ? new Uint16Array(M.i) : new Uint32Array(M.i),
    b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'),
    o = {
      nv,
      lo: lo.map((v) => +v.toFixed(5)),
      hi: hi.map((v) => +v.toFixed(5)),
      wide: nv >= 65536 ? 1 : 0,
      p: b64(P),
      n: b64(N),
      c: b64(C),
      i: b64(I),
    };
  if (M.line !== undefined) o.line = M.line;
  if (M.m?.some((v) => v)) o.m = b64(new Uint8Array(M.m.map((v) => Math.round(max(0, min(1, v)) * 255))));
  if (M.t) o.t = b64(new Uint16Array(M.t.map((v) => Math.round(max(0, min(1, v)) * 65535)))); // four a vertex: see tools/boss.mjs
  if (skinned) {
    o.j = b64(new Uint8Array(M.j));
    // the four must add up to exactly 255, or a model far from the origin of its bones is pulled about
    const w = new Uint8Array(M.w.map((v) => Math.round(v * 255)));
    for (let i = 0; i < w.length; i += 4) {
      // the heaviest can spare it
      let k = i;
      for (let a = i + 1; a < i + 4; a++) if (w[a] > w[k]) k = a;
      w[k] += 255 - w[i] - w[i + 1] - w[i + 2] - w[i + 3];
    }
    o.w = b64(w);
  }
  return o;
}

// name becomes js/mesh/<name>.js. Give several models as { key: parts } to keep a family in one file.
export function sculpt(name, models, { skinned = false } = {}) {
  if (Array.isArray(models)) models = { main: models };
  const t = Date.now(),
    out = {};
  for (const [k, parts] of Object.entries(models)) {
    const M = Array.isArray(parts) ? build(parts) : parts; // or a mesh you built yourself
    out[k] = pack(M, skinned);
    if (parts.edge) out[k].edge = parts.edge; // only this many triangles, from the first, get an outline
    console.log(`${name}.${k}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`);
  }
  save(name, out, t);
}
export function save(name, out, t = Date.now()) {
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '../js/mesh', name + '.js');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `// Made by tools/. Do not edit by hand.\nexport default ${JSON.stringify(out)};\n`);
  console.log(`${name}: ${(fs.statSync(file).size / 1024) | 0} KB in ${((Date.now() - t) / 1000).toFixed(1)}s`);
}
await MeshoptSimplifier.ready;
