import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../js/three.js';

const context = new Proxy({}, { get: (_, k) => (k === 'getImageData' || k === 'createImageData' ? (...q) => ({ data: new Uint8ClampedArray((q[2] ?? q[0]) * (q[3] ?? q[1]) * 4) }) : () => context), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => context, width: 1, height: 1 }), createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) };
const { layout } = await import('../js/realm_layout.js');
const { NODES } = await import('../js/atlas.js');
const { roomName, stageOf } = await import('../js/realm_stages.js');
const { clampToLand, floorAt, onCrossing, rim } = await import('../js/footprint.js');
const { exitDirection } = await import('../js/promenade.js');
const { outline } = await import('../js/terrace_parts.js');
const { cutting } = await import('../js/hours/carve.js');
const { surfaceMat } = await import('../js/hours/surface.js');
const { longStreet } = await import('../js/hours/long_street.js');
const { length } = await import('../js/hours/route.js');

const plan = (count = 1, walking = false, seed = 5) => layout(seed, false, 0, count, null, NODES['hours.east'], walking), { abs, hypot } = Math;
function built(rich) {
  const lay = plan(), w = { rich, g: new T.Group(), glow: new T.MeshBasicMaterial(), anim: [], solids: [], halos: [], ao() {}, R: () => 0.5, lay };
  w.roadsOf = (i) => lay.B.filter((b) => b.a === i || b.b === i).map((b) => { const { x, z } = exitDirection(lay.P, b, i); return [x, z, b.w + 0.28, rim(lay.P[i])]; });
  cutting(rich); const street = longStreet(w, surfaceMat(rich)); lay.P.forEach((p, i) => { outline(w, p, i); if (!p.boss) street.court(p, i); }); lay.B.forEach((b) => street.street(b)); street.air(); return { w, lay, street };
}
const fine = built(true), light = built(false);

test('Clock Street is about four hundred metres from the ship to the far rail, with rooms to the side', () => {
  const lay = plan(); assert.ok(length(lay) > 385 && length(lay) < 440, length(lay) + ' metres');
  assert.deepEqual(lay, plan()); assert.deepEqual(plan(1, true, 77).P, lay.P); // the same in Explore as in the mission, whatever the seed
  assert.equal(lay.P.findIndex((p) => p.boss), 8); assert.equal(lay.P.filter((p) => p.kind === 'vault').length, 5);
  const names = lay.P.map((p, i) => roomName(stageOf('hours', 'clock-street'), lay.P, i)); assert.equal(new Set(names).size, lay.P.length);
  assert.equal(plan(0).P.length, 2); assert.ok(layout(5, false, 0, 1, null, NODES['hours.tide']).P.length < 6); // everything else is as long as it was
});

test('Clock Street: nothing stands in the way from one court to the next, and the middle of every court is free', () => {
  const { w, lay } = fine;
  for (const s of w.solids) { assert.ok(floorAt(lay.P, s.x, s.z) >= 0 || onCrossing(lay, s.x, s.z, 0), `out of reach ${s.x},${s.z}`); for (const p of lay.P) assert.ok(hypot(s.x - p.x, s.z - p.z) - s.r > 4.5, p.key); }
  for (const b of lay.B) { const a = lay.P[b.a], c = lay.P[b.b], l = hypot(c.x - a.x, c.z - a.z); for (let i = 0; i <= 60; i++) { const o = { x: a.x + ((c.x - a.x) * i) / 60, z: a.z + ((c.z - a.z) * i) / 60 }; assert.deepEqual(clampToLand(lay, { ...o }, 0.5), o); assert.ok(l > 0 && w.solids.every((s) => hypot(s.x - o.x, s.z - o.z) - s.r > 0.8), `${a.key} to ${c.key}`); } }
});

test('Clock Street: no wall reaches in over the floor below the height of a man', () => {
  const { w, lay, street } = fine, V = new T.Vector3(); w.g.updateMatrixWorld(true);
  const sand = ['heap', 'heap2', 'fallS']; // which lies where it fell
  for (const { m, r, name } of street.items) { if (r < 7 || sand.includes(name) || !m.geometry.attributes) continue; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 7) { V.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); assert.ok(Number.isFinite(V.x + V.y + V.z)); if (V.y > 0.4 && V.y < 2.2) assert.ok(floorAt(lay.P, V.x, V.z, 1.1) < 0 && !onCrossing(lay, V.x, V.z, 1.1), `${m.position.x.toFixed(1)},${m.position.z.toFixed(1)} r ${r.toFixed(1)}: ${V.x.toFixed(1)},${V.y.toFixed(1)},${V.z.toFixed(1)}`); } }
});

for (const [{ lay, street }, most, kind] of [[fine, 1400000, 'fine'], [light, 680000, 'light']]) test(`Clock Street: only what is near is drawn, and only finely when it is nearer still (${kind})`, () => {
  for (const p of lay.P) { street.watch({ position: { x: p.x, z: p.z + 16 } }); let n = 0; for (const { m, z, r } of street.items) if (m.visible && z - r < p.z + 16) n += (m.geometry.index.count / 3) * (m.count ?? 1); assert.ok(n < most, `${p.key} ${n | 0}`); }
  street.watch({ position: { x: 0, z: 16 } }); assert.ok(street.items.some(({ m }) => !m.visible)); assert.ok(abs(street.items.length) > 300);
});
