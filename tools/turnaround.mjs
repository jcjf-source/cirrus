// Sculpting to a turnaround, for whoever has one with a front, a side and a back in it (pascal.mjs, doves.mjs, parasol.mjs, guest.mjs).
// Everything is written in the painting's own pixels, straight off the picture: q how far out from the middle (|x|), y down the page, z across
// the picture of his side. So front, side and back meet by themselves, and the painting can be laid over the sculpture (js/shelfrig.js).
//   part({ box: [q0, q1, y0, y1, z0, z1], cell, tris, skin, view, prims, side })   a sculpted piece; q may be negative
//   bare: (x, y, z, normal) => a colour, wherever the painting would be wrong
//   sculpted(import.meta.url, 'pascal', () => parts)   makes js/mesh/boss_pascal.js, every piece on a thread of its own
import fs from 'fs';
import os from 'os';
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { fileURLToPath } from 'url';
import { meshPart, pack, save, field, eval1 } from './sculpt.mjs';
import { Raw } from './raw.mjs';
import { K, rigOf, shine, spot, CODES } from '../js/shelfrig.js';

const { max, min, abs, hypot, exp, floor, PI, sin, cos, atan2 } = Math;
export { max, min, abs, hypot, exp, floor, PI, sin, cos, atan2, K, Raw };
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  step = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  },
  tri = (v) => abs(2 * (v - floor(v + 0.5))),
  bump = (v, w) => exp(-((v / w) ** 2)),
  // straight lines between [at, value] pairs
  line = (P, v) => {
    if (v <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++) if (v < P[i][0]) return mix(P[i - 1][1], P[i][1], (v - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
    return P.at(-1)[1];
  };
export const SIDES = [-1, 1],
  LR = (s) => (s < 0 ? 'R' : 'L');

/* ---------- shapes, all in pixels ---------- */
// rows of [height, how far out its middle is, half its width, back, front]. fat: how square it is. keel: a ridge down its front, kw wide
export const loft = (rows, { grow = 0, fat = 2, keel = 0, kw = 25, soft = 8 } = {}) => {
  const R = [...rows].sort((a, b) => a[0] - b[0]),
    row = (y) => {
      if (y <= R[0][0]) return R[0];
      for (let i = 1; i < R.length; i++)
        if (y < R[i][0]) {
          const t = (y - R[i - 1][0]) / (R[i][0] - R[i - 1][0]);
          return R[i].map((v, k) => mix(R[i - 1][k], v, t));
        }
      return R.at(-1);
    };
  return (q, y, z) => {
    const u = row(y - soft),
      v = row(y + soft),
      xc = (u[1] + v[1]) / 2,
      hw = (u[2] + v[2]) / 2 + grow,
      z0 = (u[3] + v[3]) / 2 - grow,
      z1 = (u[4] + v[4]) / 2 + grow + keel * max(0, 1 - abs(q - xc) / kw),
      a = (q - xc) / hw,
      hd = (z1 - z0) / 2,
      b = (z - (z0 + z1) / 2) / hd,
      k = fat === 2 ? hypot(a, b) : (abs(a) ** fat + abs(b) ** fat) ** (1 / fat),
      g = hypot(a / hw, b / hd);
    return g < 1e-6 ? -min(hw, hd) : ((k * (k - 1)) / g) * 0.92;
  };
};
// a plate of that shape, there only where edge < 0, with a raised border
export const plate =
  (d, edge, { th = 8, rim = 3, wide = 7 } = {}) =>
  (q, y, z) => {
    const e = edge(q, y, z);
    return max(abs(d(q, y, z) + th / 2) - th / 2 - rim * step(-wide - 2, -wide + 1, e), e);
  };
// a box with rounded edges: middle, then half its size each way
export const block = (x, y, z, w, h, d, r = 2) => (q, v, u) => {
  const a = abs(q - x) - w + r,
    b = abs(v - y) - h + r,
    c = abs(u - z) - d + r;
  return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r;
};
export const capsule = (A, B, ra, rb = ra) => {
  const d = B.map((v, i) => v - A[i]),
    l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1;
  return (x, y, z) => {
    const t = clamp(((x - A[0]) * d[0] + (y - A[1]) * d[1] + (z - A[2]) * d[2]) / l);
    return hypot(x - A[0] - d[0] * t, y - A[1] - d[1] * t, z - A[2] - d[2] * t) - ra - (rb - ra) * t;
  };
};
export const ball = (x, y, z, a, b = a, c = a) => (q, v, u) => {
  const X = q - x,
    Y = v - y,
    Z = u - z,
    k = hypot(X / a, Y / b, Z / c),
    g = hypot(X / a / a, Y / b / b, Z / c / c);
  return g < 1e-9 ? -min(a, b, c) : (k * (k - 1)) / g;
};
// a thorn: a cone with a sharp tip
export const thorn = (A, B, r) => capsule(A, B, r, 0.6);
// a flat outline in q and y, from z0 to z1. thin: how it narrows towards its edge, over how many pixels
export const outline = (pts, z0, z1, { round = 1.5, bevel = 0 } = {}) => (x, y, z) => {
  let d = 1e9,
    inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[i],
      [bx, by] = pts[j],
      ex = bx - ax,
      ey = by - ay,
      t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
    d = min(d, hypot(x - ax - ex * t, y - ay - ey * t));
    if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) inside = !inside;
  }
  if (inside) d = -d;
  const half = (z1 - z0) / 2,
    th = bevel ? half * min(1, max(0, -d) / bevel) : half,
    a = d + round,
    b = (abs(z - (z0 + z1) / 2) - th + round) * (bevel ? 1 / hypot(1, half / bevel) : 1);
  return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - round;
};

/* ---------- from pixels to metres ---------- */
export function studio(name) {
  const rig = rigOf(name),
    toZ = (z) => rig.side + z / K,
    toY = (y) => rig.floor - y / K;
  // colour: [below, above], linear between them down the shape. o.side: one side of him only; o.whole: x itself, not |x|
  const form = (f, colour, o = {}) => {
    const s = o.side;
    return field((x, y, z) => f(s ? x * s / K : o.whole ? x / K : abs(x) / K, toY(y), toZ(z)) * K, o.range ? o.range.map((v) => (rig.floor - v) * K).sort((a, b) => a - b) : [0, 1], { ...colour, ...o });
  };
  const at = (x, y, z) => [x * K, (rig.floor - y) * K, (z - rig.side) * K];
  const part = ({ box, cell = 4.2, side, skin, prims, ...o }) => {
    let [a, b, c, d, e, f] = box;
    if (side) [a, b] = side < 0 ? [-b, -a] : [a, b];
    const m = at((a + b) / 2, (c + d) / 2, (e + f) / 2),
      span = (max(b - a, d - c, f - e) / 2 + 14) * K;
    return {
      cell: cell * K, span, center: m, slack: 16 * K, ao: 0, tris: 400, view: [1, 1, 1, 0], prims,
      skin: typeof skin === 'string' ? () => ({ [rig.BONES[skin]]: 1 }) : (x, y, z) => skin(abs(x) / K, toY(y), toZ(z), x),
      ...o,
    };
  };
  const two = (a, b, t) => ({ [rig.BONES[a]]: 1 - t, [rig.BONES[b]]: t });
  return { rig, form, part, at, two, toY, toZ };
}

/* ---------- laying the painting on, vertex by vertex, so that they keep their colours when they break ---------- */
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
function painter(name) {
  const PIC = fs.readFileSync(new URL(`./${name}.rgb`, import.meta.url)),
    rig = rigOf(name),
    look = ([u, v]) => {
      const i = (clamp(floor(v * 2048), 0, 2047) * 2048 + clamp(floor(u * 2048), 0, 2047)) * 3;
      return [0, 1, 2].map((k) => lin(PIC[i + k] / 255));
    };
  return (p, n, view) => {
    const w = [(max(0, n[2]) ** 5 + 1e-5) * view[0], (abs(n[0]) ** 5 + 1e-5) * view[1], (max(0, -n[2]) ** 5 + 1e-5) * view[2]],
      t = w[0] + w[1] + w[2],
      c = ['front', 'side', 'back'].map((s) => look(spot(rig, view[3], s, p)));
    // where nobody painted it, some pieces keep the colour they were cut from
    const own = shine(rig, view[3]).cut;
    return [t > 0 ? (own > 2.5 ? step(0.05, 0.2, t) : own > 1.5 ? step(0.0002, 0.01, t) : 1) : 0, [0, 1, 2].map((i) => (c[0][i] * w[0] + c[1][i] * w[1] + c[2][i] * w[2]) / (t || 1))];
  };
}

export async function sculpted(url, name, make) {
  const parts = make();
  if (!isMainThread) {
    parentPort.on('message', (i) => parentPort.postMessage([i, meshPart(parts[i], (x, y, z) => eval1(parts[i].prims, x, y, z))]));
    return;
  }
  const t0 = Date.now(),
    jobs = parts.map((p, i) => i).filter((i) => !parts[i].raw).sort((a, b) => cost(parts[b]) - cost(parts[a])),
    done = parts.map((p) => p.raw);
  function cost(p) {
    return (p.prims.length * p.span ** 2) / p.cell ** 2;
  }
  let left = jobs.length;
  await new Promise((ok, no) => {
    // leave the machine some room
    for (let i = 0; i < min(jobs.length, max(1, os.availableParallelism() - 5)); i++) {
      const w = new Worker(fileURLToPath(url));
      const next = () => (jobs.length ? w.postMessage(jobs.shift()) : w.terminate());
      w.on('message', ([j, m]) => {
        done[j] = m;
        next();
        if (!--left) ok();
      });
      w.on('error', no);
      next();
    }
  });
  const laid = painter(name),
    out = {};
  for (const group of new Set(parts.map((p) => p.group ?? 'main'))) {
    const M = { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] };
    parts.forEach((part, k) => {
      if ((part.group ?? 'main') !== group) return;
      const m = done[k],
        base = M.p.length / 3,
        [f, s, b, code] = part.view ?? [0, 0, 0, 0],
        view = [f, s, b, typeof code === 'string' ? code : CODES(name)[code ?? 0]];
      if (!m.i.length) console.warn(`part ${k} is empty at`, part.center?.map((v, i) => (i === 1 ? rigOf(name).floor - v / K : v / K + (i ? rigOf(name).side : 0)).toFixed(0)));
      for (let v = 0; v < m.p.length; v += 3) {
        const R = rigOf(name),
          // where nobody could have painted: under a hat, inside a breastplate. It keeps the colour it is given here
          own = part.bare?.(m.p[v] / K, R.floor - m.p[v + 1] / K, m.p[v + 2] / K + R.side, m.n.slice(v, v + 3)),
          [q, c] = own ? [1, own] : laid(m.p.slice(v, v + 3), m.n.slice(v, v + 3), view);
        for (let a = 0; a < 3; a++) m.c[v + a] = mix(m.c[v + a], c[a], q);
        if (own) M.t.push(0, 0, 0, CODES(name).indexOf(view[3]) / 15);
        else M.t.push(f, s, b, CODES(name).indexOf(view[3]) / 15);
      }
      for (const q of ['p', 'n', 'c', 'm', 'j', 'w']) for (const v of m[q] ?? []) M[q].push(v);
      for (const v of m.i) M.i.push(v + base);
      if (process.env.COUNT) console.log(k, part.name ?? '', m.i.length / 3, part.tris ?? '');
    });
    out[group] = pack({ ...M, m: undefined }, true);
    console.log(`boss_${name}.${group}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`);
  }
  save('boss_' + name, out, t0);
}

/* ---------- pieces more than one of them has ---------- */
// a sheet of cloth, one layer thick: P(u, v) in pixels as [x, y, z], u from the top down, v across from left to right; bone(u, v) => { name: weight }
export function cloth(S, { nu = 14, nv = 8, P, bone, out = 1 }) {
  const m = new Raw(false),
    at = (u, v) => S.at(...P(u, v)),
    E = 1e-3,
    g = [];
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const u = i / nu,
        v = j / nv,
        d = (a, b) => b.map((q, k) => q - a[k]),
        U = d(at(clamp(u - E), v), at(clamp(u + E), v)),
        W = d(at(u, clamp(v - E)), at(u, clamp(v + E))),
        n = [U[1] * W[2] - U[2] * W[1], U[2] * W[0] - U[0] * W[2], U[0] * W[1] - U[1] * W[0]].map((q) => q * out),
        l = hypot(...n) || 1;
      const b = Object.entries(bone(u, v)).filter(([, w]) => w > 0.001).sort((a, b) => b[1] - a[1]).slice(0, 4),
        sum = b.reduce((t, q) => t + q[1], 0);
      g.push(m.v(at(u, v), n.map((q) => q / l), [0.05, 0.05, 0.09], b.map(([k, w]) => [S.rig.BONES[k], w / sum])));
    }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j,
        b = a + nv + 1;
      m.t(g[a], g[a + 1], g[b + 1]);
      m.t(g[a], g[b + 1], g[b]);
    }
  return m.mesh;
}
// a hand closed round a hilt, in armour: the palm towards +X, the hilt along Y. Sizes in metres, then k
import { place, ell, cap, cyl, sphere } from './sculpt.mjs';
export function fist(H, s, { k = 1, plate: P, joint: J, glove: L }) {
  const G = { o: H.o, x: H.x.map((v) => (-s * v) / k), y: H.y.map((v) => v / k), z: H.z.map((v) => v / k) },
    prims = [
      ell(0.034, 0.078, 0.088, { p: [-0.044, 0, -0.062], ...L }),
      ell(0.056, 0.08, 0.052, { p: [-0.008, 0, 0.012], ...L }),
      ...[0, 1, 2].map((i) => cyl(0.076 - i * 0.003, 0.076 - i * 0.003, 0.034, 0.006, { p: [-0.012, 0, -0.118 + i * 0.033], r: [PI / 2, 0, 0], ...P, disp: (x, y, z) => (x > 0.02 ? -0.05 : -0.012 * step(0.03, 0.07, abs(z))) })),
      ...[0, 1, 2, 3].flatMap((i) => {
        const y = 0.06 - i * 0.041,
          f = [1, 1.05, 1, 0.9][i],
          c = { ...P, k: 0.004 };
        return [
          cap([-0.066, y, -0.012], [-0.05 * f, y, 0.05], 0.0205, 0.02, c),
          cap([-0.045 * f, y, 0.06], [0.012, y, 0.074 * f], 0.02, 0.019, c),
          cap([0.028, y, 0.068 * f], [0.055, y, 0.018], 0.019, 0.017, c),
          cap([0.055, y, 0.008], [0.035, y, -0.03], 0.017, 0.013, c),
          ell(0.03, 0.021, 0.027, { p: [-0.077, y, 0], ...J }),
        ];
      }),
      cap([-0.015, 0.078, -0.1], [0.045, 0.092, -0.03], 0.026, 0.024, { ...P, k: 0.01 }),
      cap([0.05, 0.092, -0.02], [0.062, 0.085, 0.04], 0.022, 0.016, { ...P }),
    ];
  // the frame shrinks what it is given; put the distances back
  return place(G, prims).map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) * k }));
}
