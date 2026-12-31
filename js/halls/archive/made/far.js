// What need not be drawn: one rule for all levels. The haze of the dark levels closes for good over the last metres before HAZE, for what is
// small, wax and paper and brass, before NEAR (make in materials.js), and what lies wholly behind it is left out. So nothing comes or goes
// that can be seen. It all goes on throwing its shadow, which is drawn once when the level opens. Bridges go by the same rule, in
// stretches: joinSpans in bench.js.
import { T, TAU, CASTER } from '../../../gfx.js';
import { pack } from '../../pack.js';
import { material, SMALL, HAZE, NEAR } from './materials.js';

const { min, max, atan2, floor, PI } = Math;
const STAYS = new Set(['surrounds', 'panel', 'water']);
export function horizon(c) {
  let list; const find = () => {
    list = []; const box = new T.Box3(); for (const g of c.w.g.children) {
      const { part, layer, shadow } = g.userData, own = g.isMesh && !g.isInstancedMesh && part && part !== 'Bridges' && !shadow && !STAYS.has(layer), moves = g.isGroup && c.motions.some((q) => q.mesh === g); if (!own && !moves) continue;
      box.setFromObject(g); if (box.isEmpty()) continue; const all = []; g.traverse((o) => { if (o.isMesh && !o.userData.shadow) all.push([o, !!(o.layers.mask & (1 << CASTER))]); }); list.push({ all, box: box.clone().expandByScalar(moves ? 3 : 0), end: !moves && SMALL.has(g.name.split(' / ')[2]) ? NEAR : HAZE, on: true });
    }
  };
  c.watching.push(({ cam }) => {
    if (!c.shut.value) return; if (!list) find();
    for (const q of list) { const on = q.box.distanceToPoint(cam.position) < q.end; if (on === q.on) continue; q.on = on; for (const [o, caster] of q.all) if (on) { o.layers.enable(0); if (!caster) o.layers.disable(CASTER); } else { o.layers.enable(CASTER); o.layers.disable(0); } }
  });
}

// The hall round the rooms is one great ring, some 290 000 triangles, and the camera stands inside it. Its largest meshes are put in order
// round the middle of the level, so that only the part in the picture is drawn. Asked before a room lays down its batches
const N = 36, WIDE = 70;
export function ring(r) {
  const { c } = r, all = []; if (![...r.lots].some(([key, l]) => key.startsWith('surrounds|') && l.m >= 24000)) return;
  const out = c.lay.P.flatMap((p) => p.outline), mid = [0, 1].map((e) => (min(...out.map((p) => p[e])) + max(...out.map((p) => p[e]))) / 2);
  for (const [key, lot] of [...r.lots]) {
    const [layer, mat, title] = key.split('|'); if (layer !== 'surrounds' || title || lot.m < 24000) continue; r.lots.delete(key);
    const g = lot.geometry(); pack(g); const I = g.index.array, P = g.attributes.position.array, n = I.length / 3, part = new Uint8Array(n), box = Array.from({ length: N + 1 }, () => new T.Box3()), p = new T.Vector3();
    for (let t = 0; t < n; t++) { const v = [0, 1, 2].map((j) => I[t * 3 + j] * 3), x = v.map((i) => P[i]), z = v.map((i) => P[i + 2]), big = max(max(...x) - min(...x), max(...z) - min(...z)) > WIDE; part[t] = big ? N : floor(((atan2((z[0] + z[1] + z[2]) / 3 - mid[1], (x[0] + x[1] + x[2]) / 3 - mid[0]) + PI) / TAU) * N * 0.99999); for (const i of v) box[part[t]].expandByPoint(p.fromArray(P, i)); }
    // what spans the whole hall comes first, then the sectors in their order: any arc of them is one run, or two if it passes the first
    const from = [], A = new I.constructor(I.length); let o = 0; for (const s of [N, ...Array(N).keys()]) { from[s] = o; for (let t = 0; t < n; t++) if (part[t] === s) for (let j = 0; j < 3; j++) A[o++] = I[t * 3 + j]; } I.set(A);
    const mesh = new T.Mesh(g, [material(mat)]); mesh.name = r.part.id + ' / surrounds / ' + mat; Object.assign(mesh.userData, { part: r.part.id, layer: 'surrounds' }); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false; c.w.g.add(mesh); g.groups = [{ start: 0, count: A.length, materialIndex: 0 }];
    all.push({ mesh, box: box.slice(0, N).map((q) => q.expandByScalar(4)), start: (q) => (q === N ? A.length : from[q]), wide: from[0] });
  }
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
