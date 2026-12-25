// Sculpts many models at once, on as many threads as the machine can spare, and gives each a plain figure for its shadow.
//   await many(import.meta.url, 'hero', { helm0, chest0 }, { helm: 130, chest: 420 })
// pieces: name => () => ({ main: [parts], glow: [parts] }). low: triangles of the plain figure, by name without its number.
// Asked for names on the command line, it makes only those and leaves the rest of the file as it is.
import os from 'os';
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { fileURLToPath } from 'url';
import { MeshoptSimplifier } from 'meshoptimizer';
import { build, meshPart, pack, save, solid } from './sculpt.mjs';
const { max, min, abs } = Math;

// a finished mesh with a third of its triangles, for a shadow
export function coarse(m) {
  const n = Math.ceil(m.i.length / 9) * 3,
    I = MeshoptSimplifier.simplifySloppy(new Uint32Array(m.i), new Float32Array(m.p), 3, null, n, 0.08)[0],
    to = new Map(),
    out = { p: [], n: [], c: [], j: [], w: [], i: [] };
  for (const v of I) {
    if (!to.has(v)) {
      to.set(v, to.size);
      for (const [k, w] of [['p', 3], ['n', 3], ['c', 3], ['j', 4], ['w', 4]]) out[k].push(...m[k].slice(v * w, v * w + w));
    }
    out.i.push(to.get(v));
  }
  return out;
}
export async function many(url, file, pieces, low) {
  const made = {};
  function piece(name) {
    if (made[name]) return made[name];
    const q = pieces[name](),
      // finished meshes (feathers, cloth) are not sculpted, and cast no shadow of their own unless a part says so
      S = q.main.filter((p) => p.prims && p.skin && !p.shadow && p.line !== false && p.tris > 49),
      L = S.map((p) => ({ d: solid(p.prims), s: p.skin }));
    q.low = [
      S.length && {
        cell: 0.018,
        tris: low[name] ?? low[name.replace(/\d+$/, '')],
        span: 1.25,
        center: [0, 1.1, 0],
        ao: 0,
        slack: 0.05,
        prims: S.flatMap((p) => p.prims).filter((p) => !p.sub),
        // every bone from whichever part is closest
        skin: (x, y, z) => {
          let b = 9,
            s;
          for (const p of L) {
            const d = abs(p.d(x, y, z));
            if (d < b) [b, s] = [d, p.s];
          }
          return s(x, y, z);
        },
      },
      ...q.main.filter((p) => p.shadow).map((p) => (p.mesh ? { mesh: coarse(p.mesh) } : { ...p, tris: Math.ceil(p.tris / 3) })),
    ].filter(Boolean);
    return (made[name] = q);
  }
  const nearest = (parts) => (x, y, z) => {
    let d = 1e3;
    for (const p of parts) if (p.prims) for (const q of p.prims) if (!q.sub) d = min(d, q.dist(x, y, z));
    return d;
  };
  if (!isMainThread) {
    parentPort.on('message', ([name, key, i]) => {
      const parts = piece(name)[key];
      parentPort.postMessage([name, key, i, parts[i].mesh ?? parts[i].raw ?? meshPart(parts[i], nearest(parts))]);
    });
    return;
  }
  const t = Date.now(),
    asked = process.argv.slice(2),
    names = asked.length ? asked : Object.keys(pieces),
    jobs = names.flatMap((n) => Object.entries(piece(n)).flatMap(([k, parts]) => parts.map((p, i) => [n, k, i])));
  // the slow ones first, so nobody waits for one at the end
  const cost = ([n, k, i]) => {
    const p = piece(n)[k][i];
    return p.prims ? (p.prims.length * (k === 'low' ? 3 : 1) * (p.span ?? 1) ** 2) / p.cell ** 2 : 0;
  };
  jobs.sort((a, b) => cost(b) - cost(a));
  const done = {};
  let left = jobs.length;
  await new Promise((ok, no) => {
    for (let i = 0; i < min(jobs.length, max(1, os.availableParallelism() - 4)); i++) {
      const w = new Worker(fileURLToPath(url));
      const next = () => (jobs.length ? w.postMessage(jobs.shift()) : w.terminate());
      w.on('message', ([n, k, j, m]) => {
        (done[n + k] ??= [])[j] = m;
        next();
        if (!--left) ok();
      });
      w.on('error', no);
      next();
    }
  });
  let out = {};
  if (asked.length) out = (await import(`../js/mesh/${file}.js`)).default;
  for (const n of names)
    for (const [k, parts] of Object.entries(piece(n))) {
      const M = build(parts.map((p, i) => ({ line: p.line, mesh: done[n + k][i] })));
      done[n + k].forEach((m, i) => m.i.length || console.warn(`${n} ${k} ${i} is empty`));
      (out[n] ??= {})[k] = pack(M, true);
      console.log(`${n}.${k}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`);
    }
  save(file, out, t);
}
