// Sculpting to a painting that shows only a front (widow.mjs, trellis.mjs, pippin.mjs). Everything is written in the painting's own pixels: x out from
// the middle, y down the page, z towards us. The painting is laid over whatever faces us, and cloth by the yard over the rest (js/orchardbody.js).
//   part({ box: [x0, x1, y0, y1, z0, z1], cell, tris, skin, of, lay, prims, side })
//     of: what it is made of (stuff in js/orchardrig.js). lay: 'front', painted where it faces us; 'both', and from behind too. mirror: as his right side is painted. onto(x, y): the place in the painting that is laid there. turns: [a, b], how far it faces us where the painting has gone, and where it is all there. broken(x, y, z, n): true on the edge of a
//     break, which is painted whichever way it faces. bare(x, y, colour): true where the painting shows something else
//   sculpted(import.meta.url, 'widow', { main: () => parts })   makes js/mesh/boss_widow.js, every piece on a thread of its own
import fs from 'fs';
import os from 'os';
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { fileURLToPath } from 'url';
import { meshPart, pack, save, field, eval1 } from './sculpt.mjs';
import { Raw } from './raw.mjs';
import { rigOf, STUFF } from '../js/orchardrig.js';
import { mix, clamp, step } from './turnaround.mjs';
export * from './turnaround.mjs';

const { max, min, abs, hypot, floor, PI } = Math;

export function studio(name) {
  const rig = rigOf(name),
    { K } = rig,
    toY = (y) => rig.floor - y / K,
    at = (x, y, z) => [x * K, (rig.floor - y) * K, z * K],
    bones = (o) => Object.fromEntries(Object.entries(o).map(([b, w]) => [rig.BONES[b], w]));
  // colour matters only where nobody painted it. o.side: written for his left and put on that side
  const form = (f, o = {}) => {
    const s = o.side;
    return field((x, y, z) => f(s ? (x * s) / K : o.whole ? x / K : abs(x) / K, toY(y), z / K) * K, [0, 1], { color: 0x808080, ...o });
  };
  // the same, written along a bone: x across it, y from its joint towards the next, z out of its back. All in pixels
  const along = (bone, f, o = {}) => {
    const F = rig.FRAMES[rig.BONES[bone]], s = bone.endsWith('R') ? -1 : 1;
    return field((x, y, z) => {
      const a = x - F.o[0], b = y - F.o[1], c = z - F.o[2];
      return f(((a * F.x[0] + b * F.x[1] + c * F.x[2]) / K) * s, (a * F.y[0] + b * F.y[1] + c * F.y[2]) / K, (a * F.z[0] + b * F.z[1] + c * F.z[2]) / K) * K;
    }, [0, 1], { color: 0x808080, ...o });
  };
  const part = ({ box, cell = 6, side, skin, prims, near, ...o }) => {
    let m, span;
    if (near) [m, span] = [near[0], near[1] * K];
    else {
      let [a, b, c, d, e, f] = box;
      if (side) [a, b] = side < 0 ? [-b, -a] : [a, b];
      m = at((a + b) / 2, (c + d) / 2, (e + f) / 2);
      span = (max(b - a, d - c, f - e) / 2 + 3 * cell) * K;
    }
    return { cell: cell * K, span, center: m, slack: 4 * cell * K, ao: 0, tris: 400, prims, skin: typeof skin === 'function' ? (x, y, z) => { const b = skin(x / K, toY(y), z / K); return bones(typeof b === 'string' ? { [b]: 1 } : b); } : () => bones(typeof skin === 'string' ? { [skin]: 1 } : skin), ...o };
  };
  // a sheet: P(u, a) in pixels, u down it, a across from a0 to a1. uv(u, a) => a place on the sheet's own cloth, 0 to 1 each way. bone(u, a, p) => { name: weight }
  const sheet = ({ nu, na, a0 = -PI, a1 = PI, P, bone, uv, facing = 1, ...o }) => {
    const m = new Raw(false), E = 1e-3, g = [], at3 = (u, a) => at(...P(u, a)), t = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= na; j++) {
      const u = i / nu, a = mix(a0, a1, j / na), d = (p, q) => q.map((v, k) => v - p[k]),
        U = d(at3(max(0, u - E), a), at3(min(1, u + E), a)), A = d(at3(u, a - E), at3(u, a + E)),
        n = [U[1] * A[2] - U[2] * A[1], U[2] * A[0] - U[0] * A[2], U[0] * A[1] - U[1] * A[0]].map((v) => v * facing),
        w = Object.entries(bone(u, a, P(u, a))).filter(([, v]) => v > 0.004).sort((p, q) => q[1] - p[1]).slice(0, 4), sum = w.reduce((t, q) => t + q[1], 0);
      g.push(m.v(at3(u, a), hypot(...n) < 1e-12 ? [0, 1, 0] : n, [0.2, 0.18, 0.16], w.map(([b, v]) => [rig.BONES[b], v / sum])));
      t.push(uv ? uv(u, a) : null);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < na; j++) {
      const a = i * (na + 1) + j, b = a + na + 1;
      m.t(g[a], g[a + 1], g[b + 1]);
      m.t(g[a], g[b + 1], g[b]);
    }
    return { raw: m.mesh, uvs: uv ? t : null, ...o };
  };
  // flowers and leaves: a square of cloth, a little cupped, that faces `out`. at: its middle, or for a leaf its stalk. r: how large
  const frame = (out, spin) => {
    const l = hypot(...out) || 1, z = out.map((v) => v / l), h = abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
      cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], x0 = cr(h, z), n = hypot(...x0), x = x0.map((v) => v / n), y = cr(z, x), c = Math.cos(spin), s = Math.sin(spin);
    return [x.map((v, i) => v * c + y[i] * s), y.map((v, i) => v * c - x[i] * s), z];
  };
  // `out` points down the page where y does
  const bloom = ({ at: p, out, r, spin = 0, bone, of = 'blossom', cup = 0.34 }) => {
    const [X, Y, Z] = frame(out, spin);
    return sheet({ name: of, of, nu: 2, na: 2, a0: -1, a1: 1, P: (u, a) => { const v = u * 2 - 1, k = cup * (a * a + v * v) * r; return p.map((q, i) => q + (X[i] * a + Y[i] * v) * r + Z[i] * k); }, uv: (u, a) => [a / 2 + 0.5, u], bone: () => (typeof bone === 'string' ? { [bone]: 1 } : bone) });
  };
  const leaf = ({ at: p, out, dir, r, bone, of = 'leaf', wide = 0.5, curl = 0.3 }) => {
    const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = (v) => v.map((q) => q / (hypot(...v) || 1)), D = un(dir), X = un(cr(D, un(out))), Z = cr(X, D);
    return sheet({ name: of, of, nu: 3, na: 2, a0: -1, a1: 1, P: (u, a) => p.map((q, i) => q + D[i] * u * r + X[i] * a * wide * r * 0.5 + Z[i] * r * (0.12 * abs(a) - curl * u * u)), uv: (u, a) => [a / 2 + 0.5, u], bone: () => (typeof bone === 'string' ? { [bone]: 1 } : bone) });
  };
  return { rig, K, form, along, part, at, toY, sheet, bones, bloom, leaf };
}
// back and forth between 0 and 1
export const fro = (v) => 1 - abs((((v % 2) + 2) % 2) - 1);

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export async function sculpted(url, name, groups, file = 'boss_' + name) {
  const made = Object.fromEntries(Object.entries(groups).map(([k, f]) => [k, f()])),
    parts = Object.entries(made).flatMap(([k, a]) => a.map((p) => ({ ...p, group: k })));
  if (!isMainThread) {
    parentPort.on('message', (i) => parentPort.postMessage([i, meshPart(parts[i], (x, y, z) => eval1(parts[i].prims, x, y, z))]));
    return;
  }
  const t0 = Date.now(),
    cost = (p) => (p.prims.length * p.span ** 2) / p.cell ** 2,
    jobs = parts.map((p, i) => i).filter((i) => !parts[i].raw).sort((a, b) => cost(parts[b]) - cost(parts[a])),
    done = parts.map((p) => p.raw);
  let left = jobs.length;
  if (left) await new Promise((ok, no) => {
    // leave the machine some room
    for (let i = 0; i < min(jobs.length, +process.env.THREADS || max(1, os.availableParallelism() - 5)); i++) {
      const w = new Worker(fileURLToPath(url)),
        next = () => (jobs.length ? w.postMessage(jobs.shift()) : w.terminate());
      w.on('message', ([j, m]) => ((done[j] = m), next(), --left || ok()));
      w.on('error', no);
      next();
    }
  });
  const rig = rigOf(name), names = STUFF(name), { size } = rig.maps, PIC = fs.readFileSync(new URL(`./${rig.sheet ?? name}.rgb`, import.meta.url)),
    look = (u, v) => {
      const i = (clamp(floor(v * size), 0, size - 1) * size + clamp(floor(u * size), 0, size - 1)) * 3;
      return [0, 1, 2].map((k) => lin(PIC[i + k] / 255));
    },
    out = {};
  for (const group in made) {
    const M = { p: [], n: [], c: [], j: [], w: [], i: [], t: [] };
    parts.forEach((part, k) => {
      if (part.group !== group) return;
      const m = done[k], base = M.p.length / 3, code = names.indexOf(part.of) / 15, S = rig.stuff[part.of], T = rig.maps[S.tile], F = rig.maps.front;
      if (code < 0) throw new Error(`nobody has any ${part.of}`);
      if (!m.i.length) console.warn(`${part.name ?? k} is empty`);
      for (let v = 0; v < m.p.length; v += 3) {
        const [x, y, z] = m.p.slice(v, v + 3), nz = m.n[v + 2];
        let u = 0, w = 0, how = 0, c;
        if (part.uvs) {
          const [a, b] = part.uvs[v / 3];
          u = (T[0] + 0.75 + clamp(a) * (T[2] - 1.5)) / size;
          w = (T[1] + 0.75 + clamp(b) * (T[3] - 1.5)) / size;
          how = 1;
          c = look(u, w);
        } else {
          // by the yard: roughly what the light will find there
          const q = [abs(m.n[v]) > 0.7 ? z : x, abs(m.n[v + 1]) > 0.7 ? z : y].map((e) => (((e / S.yard) % 1) + 1) % 1);
          c = look((T[0] + q[0] * T[2]) / size, (T[1] + (1 - q[1]) * T[3]) / size);
          if (part.lay) {
            const [X, Y] = part.onto ? part.onto(x / rig.K, rig.floor - y / rig.K) : [(part.mirror ? -abs(x) : x) / rig.K + rig.mid, rig.floor - y / rig.K];
            u = ((X - F[4]) * F[6] + F[0]) / size;
            w = ((Y - F[5]) * F[6] + F[1]) / size;
            how = part.lay === 'both' ? 2 / 3 : 1 / 3;
            const a = part.lay === 'both' ? step(0.4, 0.68, abs(nz)) : step(0.12, 0.45, nz), P = look(u, w);
            // what is painted there is what stands behind it
            if (part.bare?.(X - rig.mid, Y, P)) how = 0;
            else c = c.map((q, i) => mix(q, P[i], a));
            // where it turns away from us the painting would be drawn out into streaks
            if (part.turns) how *= step(...part.turns, nz);
            if (part.broken?.(x / rig.K, rig.floor - y / rig.K, z / rig.K, [m.n[v], m.n[v + 1], nz])) how = 1;
          }
        }
        M.c.push(...c.map((q) => q * S.dim));
        M.t.push(clamp(u), clamp(w), how, code);
      }
      for (const q of ['p', 'n', 'j', 'w']) for (const v of m[q]) M[q].push(v);
      for (const v of m.i) M.i.push(v + base);
      if (process.env.COUNT) console.log(group, part.name ?? k, m.i.length / 3, part.tris ?? '');
    });
    out[group] = pack(M, true);
    console.log(`${file}.${group}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`);
  }
  save(file, out, t0);
}
