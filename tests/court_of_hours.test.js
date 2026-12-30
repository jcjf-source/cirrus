// The twelve landmarks of the Court of Hours: each stands clear of the fight, and is soundly made on a desk and on a phone.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../js/three.js';

// The textures want a canvas when they are first asked for. Theirs is blank.
const context = new Proxy({}, { get: (_, k) => (k === 'getImageData' || k === 'createImageData' ? (...q) => ({ data: new Uint8ClampedArray((q[2] ?? q[0]) * (q[3] ?? q[1]) * 4) }) : () => context), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => context, width: 1, height: 1 }), createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) };
const { REGIONS } = await import('../js/atlas.js');
const { stagesFor } = await import('../js/realm_stages.js');
const { raise, OWN_CROSSING, OPEN_NOON } = await import('../js/hours/stages.js');
const { city } = await import('../js/hours/vista.js');

const keys = REGIONS.hours.map((n) => n.key), CLEAR = 18.5, STEP = 0.7;
// Round the last floor: the room before it lies 43 metres to the south, as the game's own layout has it
function stage(key, rich) {
  const P = [{ x: 0, z: 43, r: 14 }, { x: 0, z: 0, r: 16.5, boss: true }], w = { rich, g: new T.Group(), glow: new T.MeshBasicMaterial(), anim: [], solids: [], halos: [], ao() {}, R: () => 0.5, lay: { P, B: [{ a: 0, b: 1, w: 6.3 }], stage: key } };
  raise(w, P[1], key); return w;
}
const meshes = (w) => { const out = []; w.g.traverse((m) => m.isMesh && out.push(m)); return out; };

test('every stage of the realm has a landmark, and only they', () => {
  assert.equal(keys.length, 12); assert.equal(stagesFor('hours').length, 12);
  for (const k of keys) assert.ok(meshes(stage(k, false)).length, k);
  assert.ok(keys.includes(OWN_CROSSING)); for (const k of Object.keys(OPEN_NOON)) assert.ok(keys.includes(k), k);
});

for (const key of keys) for (const rich of [true, false]) test(`${key} leaves the fight its room, whatever swings (${rich ? 'fine' : 'light'})`, () => {
  const w = stage(key, rich), V = new T.Vector3(); let near = Infinity, tris = 0;
  for (const m of meshes(w)) {
    const { position: p, normal: n } = m.geometry.attributes, idx = m.geometry.index; tris += idx.count / 3;
    for (let i = 0; i < idx.count; i++) if (idx.getX(i) >= p.count) assert.fail('a corner that is not there');
    for (let i = 0; i < p.count; i++) if (!Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i) + n.getX(i) + n.getY(i) + n.getZ(i))) assert.fail('a corner that is nowhere');
  }
  for (const t of [0, 0.9, 2.3, 4.1, 7.7, 13]) {
    for (const f of w.anim) f(t, false);
    w.g.updateMatrixWorld(true);
    for (const m of meshes(w)) { if (t && m.parent === w.g) continue; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += t ? 5 : 1) { V.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (V.y > STEP) near = Math.min(near, Math.hypot(V.x, V.z)); } }
  }
  assert.ok(near >= CLEAR, `${near.toFixed(2)} metres from the middle`); assert.equal(w.solids.length, 0);
  assert.ok(tris < (rich ? 300000 : 220000), `${tris} triangles`);
});

test('the road of High Water is level, and as wide as the crossing under it', () => {
  const w = stage('tide', true), V = new T.Vector3(); w.g.updateMatrixWorld(true);
  for (const m of meshes(w)) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (V.z > 18.4 && Math.abs(V.x) < 6.3 && V.y > 0.08) assert.fail(`something ${V.y.toFixed(2)} high in the road at ${V.x.toFixed(1)}, ${V.z.toFixed(1)}`); } }
});

test('the city beyond is small enough to be drawn everywhere', () => {
  const all = city(); assert.equal(all.length, 3); let n = 0;
  for (const K of all) { n += K.idx.length / 3; for (let i = 0; i < K.pos.length; i += 3) assert.ok(Math.hypot(K.pos[i], K.pos[i + 2]) > 45, 'it comes too near'); } assert.ok(n < 60000, n + ' triangles');
});
