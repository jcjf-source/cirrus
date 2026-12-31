// The finished Archive (js/halls/archive/made) stands exactly where the grey model does: the same collision, sound geometry, all twelve levels.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const nothing = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 100 : k === 'data' ? new Uint8ClampedArray(4) : nothing()), apply: () => nothing(), set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => nothing(), style: {} }) };

const { decode } = await import('../js/editor/storage.js');
const { plannedStage, buildPlanned } = await import('../js/plan_stages.js');
const { registers } = await import('../js/halls/realms/stages.js');
const { record } = await import('../js/halls/fit.js');
const { T } = await import('../js/gfx.js');

// Triangles of a finished bridge that reach into the space he walks through: from over the knee to over his head, away from the rails and what stands along them
function standing(k, b) {
  const L = Math.hypot(b.C[0] - b.A[0], b.C[1] - b.A[1]), d = [(b.C[0] - b.A[0]) / L, (b.C[1] - b.A[1]) / L], w = b.way === 'secret' ? 1.2 : b.w - 1.3, found = [];
  for (const [t0, t1, y, h] of b.parts) for (const [key, l] of k.lots) {
    if (/^(surrounds|panel)/.test(key)) continue; let bad = 0; const at = Array.from({ length: l.n }, (_, i) => { const x = l.P[i * 3] - b.A[0], z = l.P[i * 3 + 2] - b.A[1], t = x * d[0] + z * d[1]; return [t, x * d[1] - z * d[0], l.P[i * 3 + 1] - k.y - y - ((h - y) * (t - t0)) / (t1 - t0)]; });
    for (let i = 0; i < l.m; i += 3) { let Q = [at[l.I[i]], at[l.I[i + 1]], at[l.I[i + 2]]]; for (const [e, s, o] of [[0, 1, t0], [0, -1, -t1], [1, 1, -w], [1, -1, -w], [2, 1, 0.8], [2, -1, -2.2]]) { const D = Q.map((q) => q[e] * s - o); Q = Q.flatMap((q, j) => { const n = (j + 1) % D.length, r = Q[n], m = D[j] / (D[j] - D[n]); return [...(D[j] > 0 ? [q] : []), ...(D[j] > 0 !== D[n] > 0 ? [q.map((v, c) => v + (r[c] - v) * m)] : [])]; }); if (Q.length < 3) break; } if (Q.length > 2) bad++; }
    if (bad) found.push(`${b.id} ${key}: ${bad} triangles between ${t0.toFixed(1)} and ${t1.toFixed(1)} m`);
  }
  return found;
}

async function build(slug, finished) {
  const stage = plannedStage('archive', slug), hall = await stage.hall(), doc = decode(JSON.parse(readFileSync(new URL('../' + stage.plan, import.meta.url), 'utf8')));
  const lay = buildPlanned(doc, hall, { seed: 1321, realm: 'archive', stage: slug }), blocked = [], block = lay.block;
  lay.block = (P, ...a) => { blocked.push(P.map(([x, z]) => [x.toFixed(4), z.toFixed(4)].join()).join(' ')); return block.call(lay, P, ...a); };
  const w = { lay, fit: finished ? undefined : record(), g: new T.Group(), lamps: [], glints: [], halos: [], time: { value: 0 }, fog: new T.Fog(0x0c1118, 30, 215), pal: { sky: [0, 0, 0] } };
  const c = hall.workshop(w, finished ? () => {} : undefined), over = [];
  if (finished) { const { bench } = c; c.bench = (part, y) => { const k = bench(part, y); if (part.parts) { const { flush } = k; k.flush = function () { over.push(...standing(this, part)); return flush.call(this); }; } return k; }; }
  for (const p of lay.P) hall.room(c, p);
  for (const b of lay.B) hall.road(c, b);
  hall.beyond(c); c.packForDisplay?.();
  return { w, c, lay, blocked, over };
}

test('the bench: own materials, whole things, firm steps, holes in a floor', async () => {
  const { Bound, without } = await import('../js/halls/archive/made/bench.js'), { register, material } = await import('../js/halls/archive/made/materials.js');
  const square = (x, w) => [[x - w, -w], [x + w, -w], [x + w, w], [x - w, w]], area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), left = (O) => without(square(0, 4), O).reduce((s, q) => s + area(q), 0);
  assert.deepEqual([square(0, 1), square(0, 1).reverse(), square(4, 1), square(9, 1), square(0, 9)].map(left), [60, 60, 62, 64, 0]);
  register('test-iron', () => new T.MeshStandardMaterial(), { shadow: false }); assert.equal(material('test-iron'), material('test-iron')); assert.ok(material('test-iron').userData.keep); assert.throws(() => register('brass', () => 0));
  const c = { w: { g: new T.Group() }, lay: { visit: { folder: 'admissions' } }, motions: [], flames: [], watching: [], panel: { parts: [] } }, k = new Bound(c, { id: 'room', y: 0 }), one = [1, 1, 1]; k.layer = 'structure';
  k.whole(() => { k.box([10, 5], 1, 1, 0, 2, ['test-iron', one], 0); k.flame([10, 5], 2); }); k.firm(() => k.box([0, 0], 1, 1, 0, 1, ['walnut', one], 0)); k.overhead(() => k.hero('high-beam', 0.5, () => k.box([0, 0], 1, 1, 9, 1, ['iron', one], 0)));
  k.openings = [square(0, 1)]; k.floor(square(0, 4), 0, ['plank', one]); k.flush();
  const by = Object.fromEntries(c.w.g.children.map((m) => [m.name.split(' / ')[2], m])), whole = (m) => [...m.geometry.attributes.whole.array.slice(0, 2)];
  assert.deepEqual(whole(by['test-iron']), [1, 0]); assert.equal(c.flames[0][9], 1); assert.equal(c.veil.pieces[0].box.hi, 2); assert.equal(by['test-iron'].castShadow, false); assert.equal(by.walnut.castShadow, true); assert.deepEqual(whole(by.walnut), [-1, 0]); assert.deepEqual(whole(by.iron), [2, 1]); assert.deepEqual(whole(by.plank), [-1, 0]);
  assert.deepEqual(by.iron.userData.turnaround, { title: 'high-beam', yaw: 0.5 });
  const { index, attributes: { position } } = by.plank.geometry; let s = 0; for (let i = 0; i < index.count; i += 3) s += area([0, 1, 2].map((j) => [position.getX(index.getX(i + j)), position.getZ(index.getX(i + j))])); assert.ok(Math.abs(s - 60) < 1e-3, 'floor ' + s);
});

test('the bench: a tube shows its outside', async () => {
  const { Bound } = await import('../js/halls/archive/made/bench.js'), c = { w: { g: new T.Group() }, lay: { visit: { folder: 'admissions' } }, motions: [], flames: [], watching: [], panel: { parts: [] } }, k = new Bound(c, { id: 'room', y: 0 }); k.layer = 'structure';
  k.tube([[-2, 1, 0], [2, 1, 0]], 0.1, ['iron', [1, 1, 1]], { cap: false }); k.flush(); const v = [0, 1, 2].map(() => new T.Vector3()); let seen = 0;
  c.w.g.traverse((m) => { if (!m.isMesh) return; const { index: I, attributes: { position: P } } = m.geometry; for (let i = 0; i < I.count; i += 3) { v.forEach((q, j) => q.fromBufferAttribute(P, I.getX(i + j)).applyMatrix4(m.matrix)); const n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])); if (n.length() < 1e-9) continue; const o = v[0].clone().add(v[1]).add(v[2]).divideScalar(3); assert.ok(n.y * (o.y - 1) + n.z * o.z > 0); seen++; } });
  assert.equal(seen, 14);
});

test('the cutaway: whole pieces, and what is fixed to them', async () => {
  const { Veil, boxOf } = await import('../js/halls/archive/made/veil.js'), { hero, hole, thin } = await import('../js/props.js');
  const box = (x, z, w, d, lo, hi, t = 0) => boxOf([[[-1, 1].flatMap((u) => [-1, 1].flatMap((v) => [lo, hi].flatMap((y) => [x + u * w * Math.cos(t) - v * d * Math.sin(t), y, z + u * w * Math.sin(t) + v * d * Math.cos(t)]))), 0, 8]]);
  const b = box(3, 4, 6, 0.5, 0, 9, 0.6); assert.ok(Math.abs(Math.max(b.w, b.d) - 6) < 0.03 && Math.abs(Math.min(b.w, b.d) - 0.5) < 0.03);
  const v = new Veil(), south = v.add(box(0, 6, 9, 1, 0, 12), 0, { host: true }), post = v.add(box(8, 7.2, 0.5, 0.5, 0, 12), 0), north = v.add(box(0, -6, 9, 1, 0, 12), 0), desk = v.add(box(0, 2, 2, 1, 0, 1.4), 0), lamp = v.add(box(30, 30, 0.3, 0.3, 6, 7), 0); v.join(0); v.open();
  hero.value.set(0, 0, 0); hole.value.set(1.6, 1, 0); thin.value = 1; v.watch({ position: new T.Vector3(0, 14, 15) }, 0); const gone = (p) => v.data[p.id];
  assert.deepEqual([south, post, north, desk, lamp].map(gone), [255, 255, 0, 0, 0]); assert.ok(lamp.airy && !south.airy);
  hero.value.set(0, 0, 30); v.watch({ position: new T.Vector3(0, 14, 45) }, 1); assert.equal(gone(south), 0); thin.value = 0; v.close();
});

for (const { folder, slug } of registers.archive) test(`archive/${folder} is finished over its own grey model`, async () => {
  const grey = await build(slug, false), fine = await build(slug, true);
  assert.deepEqual(fine.blocked, grey.blocked, 'something blocks the way in one model and not in the other');
  let triangles = 0, bytes = 0, meshes = 0;
  const counted = new Set(); // the sun's meshes share their points with the ones that are seen
  fine.w.g.traverse((m) => {
    if (!m.isMesh || m.geometry.isInstancedBufferGeometry) return; const g = m.geometry; meshes++; triangles += (g.index?.count ?? g.attributes.position.count) / 3;
    for (const [name, a] of Object.entries(g.attributes)) { if (counted.has(a.array)) continue; counted.add(a.array); bytes += a.array.byteLength; if (name !== 'position' && name !== 'color') continue; let bad = 0; for (const v of a.array) if (!Number.isFinite(v)) bad++; assert.equal(bad, 0, `${m.name}: ${bad} broken numbers in ${name}`); }
    bytes += g.index?.array.byteLength ?? 0;
  });
  assert.deepEqual(fine.over, [], 'a bridge stands in its own way'); assert.ok(meshes > 40, 'nothing was made'); assert.ok(fine.c.flames.length > 20, 'no candle burns'); assert.ok(bytes < 165 * 1048576, `${(bytes / 1048576).toFixed(0)} MiB of geometry`);
  if (process.env.MEASURE) console.log(folder, 'triangles', triangles, 'MiB', (bytes / 1048576).toFixed(1), 'meshes', meshes, 'flames', fine.c.flames.length, 'lamps', fine.w.lamps.length);
});
