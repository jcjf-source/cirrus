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

async function build(slug, finished) {
  const stage = plannedStage('archive', slug), hall = await stage.hall(), doc = decode(JSON.parse(readFileSync(new URL('../' + stage.plan, import.meta.url), 'utf8')));
  const lay = buildPlanned(doc, hall, { seed: 1321, realm: 'archive', stage: slug }), blocked = [], block = lay.block;
  lay.block = (P, ...a) => { blocked.push(P.map(([x, z]) => [x.toFixed(4), z.toFixed(4)].join()).join(' ')); return block.call(lay, P, ...a); };
  const w = { lay, fit: finished ? undefined : record(), g: new T.Group(), lamps: [], glints: [], halos: [], time: { value: 0 }, fog: new T.Fog(0x0c1118, 30, 215), pal: { sky: [0, 0, 0] } };
  const c = hall.workshop(w, finished ? () => {} : undefined);
  for (const p of lay.P) hall.room(c, p);
  for (const b of lay.B) hall.road(c, b);
  hall.beyond(c); c.packForDisplay?.();
  return { w, c, lay, blocked };
}

test('the bench: own materials, whole things, firm steps, holes in a floor', async () => {
  const { Bound, without } = await import('../js/halls/archive/made/bench.js'), { register, material } = await import('../js/halls/archive/made/materials.js');
  const square = (x, w) => [[x - w, -w], [x + w, -w], [x + w, w], [x - w, w]], area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), left = (O) => without(square(0, 4), O).reduce((s, q) => s + area(q), 0);
  assert.deepEqual([square(0, 1), square(0, 1).reverse(), square(4, 1), square(9, 1), square(0, 9)].map(left), [60, 60, 62, 64, 0]);
  register('test-iron', () => new T.MeshStandardMaterial(), { shadow: false }); assert.equal(material('test-iron'), material('test-iron')); assert.ok(material('test-iron').userData.keep); assert.throws(() => register('brass', () => 0));
  const c = { w: { g: new T.Group() }, lay: { visit: { folder: 'admissions' } }, motions: [], flames: [], watching: [], panel: { parts: [] } }, k = new Bound(c, { id: 'room', y: 0 }), one = [1, 1, 1]; k.layer = 'structure';
  k.whole(() => { k.box([10, 5], 1, 1, 0, 2, ['test-iron', one], 0); k.flame([10, 5], 2); }); k.firm(() => k.box([0, 0], 1, 1, 0, 1, ['walnut', one], 0)); k.overhead(() => k.hero('high-beam', 0.5, () => k.box([0, 0], 1, 1, 9, 1, ['iron', one], 0)));
  k.openings = [square(0, 1)]; k.floor(square(0, 4), 0, ['plank', one]); k.flush();
  const by = Object.fromEntries(c.w.g.children.map((m) => [m.name.split(' / ')[2], m])), whole = (m) => [...m.geometry.attributes.whole.array.slice(0, 4)];
  assert.deepEqual(whole(by['test-iron']), [500, 70, 250, 2]); assert.deepEqual(c.flames[0][8], [10, 1.4, 5]); assert.equal(by['test-iron'].castShadow, false); assert.equal(by.walnut.castShadow, true); assert.ok(whole(by.walnut)[1] < -9999);
  assert.equal(by.iron.castShadow, false); assert.deepEqual(by.iron.userData.turnaround, { title: 'high-beam', yaw: 0.5 });
  const { index, attributes: { position } } = by.plank.geometry; let s = 0; for (let i = 0; i < index.count; i += 3) s += area([0, 1, 2].map((j) => [position.getX(index.getX(i + j)), position.getZ(index.getX(i + j))])); assert.ok(Math.abs(s - 60) < 1e-3, 'floor ' + s);
});

for (const { folder, slug } of registers.archive) test(`archive/${folder} is finished over its own grey model`, async () => {
  const grey = await build(slug, false), fine = await build(slug, true);
  assert.deepEqual(fine.blocked, grey.blocked, 'something blocks the way in one model and not in the other');
  let triangles = 0, bytes = 0, meshes = 0;
  fine.w.g.traverse((m) => {
    if (!m.isMesh || m.geometry.isInstancedBufferGeometry) return; const g = m.geometry; meshes++; triangles += (g.index?.count ?? g.attributes.position.count) / 3;
    for (const [name, a] of Object.entries(g.attributes)) { bytes += a.array.byteLength; if (name !== 'position' && name !== 'color') continue; let bad = 0; for (const v of a.array) if (!Number.isFinite(v)) bad++; assert.equal(bad, 0, `${m.name}: ${bad} broken numbers in ${name}`); }
    bytes += g.index?.array.byteLength ?? 0;
  });
  assert.ok(meshes > 40, 'nothing was made'); assert.ok(fine.c.flames.length > 20, 'no candle burns'); assert.ok(bytes < 165 * 1048576, `${(bytes / 1048576).toFixed(0)} MiB of geometry`);
  if (process.env.MEASURE) console.log(folder, 'triangles', triangles, 'MiB', (bytes / 1048576).toFixed(1), 'meshes', meshes, 'flames', fine.c.flames.length, 'lamps', fine.w.lamps.length);
});
