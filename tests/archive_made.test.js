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
const { palettes } = await import('../js/halls/realms/palettes.js');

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
void palettes;

for (const { folder } of registers.archive) test(`archive/${folder} is finished over its own grey model`, async () => {
  const slug = ({ 'the-stacks': 'stacks', 'the-catalogue': 'catalogue', 'the-reading-room': 'reading-room', 'the-bindery': 'bindery', 'the-margins': 'margins', 'the-citadel': 'citadel', 'the-warrant': 'warrant' })[folder] ?? folder;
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
