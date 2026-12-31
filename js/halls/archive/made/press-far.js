// The hall round the rooms is one great ring of arcades, some 290 000 triangles, and the camera stands inside it. Here its largest meshes are
// put in order round the middle of the level, so that only the part in the picture is drawn.
import { T, TAU } from '../../../gfx.js';
import { pack } from '../../pack.js';
import { material } from './materials.js';
import { KIT } from './kit.js';

const { min, max, atan2, floor, PI } = Math, N = 36, WIDE = 70;
export function enclosure(k, ...q) { KIT.enclosure(k, ...q); const r = k.root; r.closing = () => turning(r); }

function turning(r) {
  const { c } = r, all = [], out = c.lay.P.flatMap((p) => p.outline), mid = [0, 1].map((e) => (min(...out.map((p) => p[e])) + max(...out.map((p) => p[e]))) / 2);
  for (const [key, lot] of [...r.lots]) {
    const [layer, mat, title] = key.split('|'); if (layer !== 'surrounds' || title || lot.m < 24000) continue; r.lots.delete(key);
    const g = lot.geometry(); pack(g); const I = g.index.array, P = g.attributes.position.array, n = I.length / 3, part = new Uint8Array(n), box = Array.from({ length: N + 1 }, () => new T.Box3()), p = new T.Vector3();
    for (let t = 0; t < n; t++) { const v = [0, 1, 2].map((j) => I[t * 3 + j] * 3), x = v.map((i) => P[i]), z = v.map((i) => P[i + 2]), big = max(max(...x) - min(...x), max(...z) - min(...z)) > WIDE; part[t] = big ? N : floor(((atan2((z[0] + z[1] + z[2]) / 3 - mid[1], (x[0] + x[1] + x[2]) / 3 - mid[0]) + PI) / TAU) * N * 0.99999); for (const i of v) box[part[t]].expandByPoint(p.fromArray(P, i)); }
    // what spans the whole hall comes first, then the sectors in their order: any arc of them is one run, or two if it passes the first
    const from = [], A = new I.constructor(I.length); let o = 0; for (const s of [N, ...Array(N).keys()]) { from[s] = o; for (let t = 0; t < n; t++) if (part[t] === s) for (let j = 0; j < 3; j++) A[o++] = I[t * 3 + j]; } I.set(A);
    const mesh = new T.Mesh(g, [material(mat)]); mesh.name = r.part.id + ' / surrounds / ' + mat; Object.assign(mesh.userData, { part: r.part.id, layer: 'surrounds' }); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false; c.w.g.add(mesh); g.groups = [{ start: 0, count: A.length, materialIndex: 0 }];
    all.push({ mesh, box: box.slice(0, N).map((q) => q.expandByScalar(4)), start: (q) => (q === N ? A.length : from[q]), wide: from[0] });
  }
  // The knobs of the rails and the candles on them: nobody sees their shadows, and there are as many triangles in those as in themselves
  const show = c.packForDisplay; c.packForDisplay = () => { show?.call(c); c.w.g.traverse((m) => { if (/^Bridges .*(brass|wax)$/.test(m.name) || / structure . wax$/.test(m.name)) m.castShadow = false; }); };
  const view = new T.Frustum(), M = new T.Matrix4(), seen = [];
  c.watching.push(({ cam }) => {
    view.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const { mesh, box, start, wide } of all) {
      for (let i = 0; i < N; i++) seen[i] = view.intersectsBox(box[i]); let gap = 0, at = 0; // the longest arc that is out of the picture
      for (let i = 0; i < N; i++) { let l = 0; while (l < N && !seen[(i + l) % N]) l++; if (l > gap) { gap = l; at = i; } }
      const a = (at + gap) % N, b = a + N - gap, over = max(0, b - N), runs = [[0, over ? start(over) : wide]]; if (gap < N) runs.push([start(a), start(min(b, N))]); mesh.geometry.groups = runs.filter(([p, q]) => q > p).map(([p, q]) => ({ start: p, count: q - p, materialIndex: 0 }));
    }
  });
}
