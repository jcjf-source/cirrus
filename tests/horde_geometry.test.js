import test from 'node:test';
import assert from 'node:assert/strict';
import { Float32BufferAttribute, PerspectiveCamera, Vector3 } from '../js/three.js';
import { height, look, raise } from '../js/lift.js';
import { HordeView, shardIndex } from '../js/horde_geometry.js';

test('a shared shard corner keeps its own paint, normal and motion at every seam', () => {
  const fields = ['normal', 'color', 'lie', 'ctr', 'rnd'];
  const a = {};
  // All five triangles have the same positions. Change a different
  // attribute of the last corner on each, as at a cut or a painted seam.
  a.position = new Float32BufferAttribute(Array.from({ length: 5 }, () => [0, 0, 0, 1, 0, 0, 0, 1, 0]).flat(), 3);
  for (const [i, field] of fields.entries()) {
    const n = field === 'rnd' ? 4 : 3;
    a[field] = new Float32BufferAttribute(new Float32Array(15 * n), n);
    a[field].array[(i * 3 + 3) * n - 1] = 1;
  }
  assert.deepEqual(shardIndex(a), [0, 1, 2, 0, 1, 5, 0, 1, 8, 0, 1, 11, 0, 1, 14]);
  // Cloth cuts omit the two collapsed triangles of a side wall.
  assert.deepEqual(shardIndex(a, [0, 1, 1]), [0, 1, 2, 0, 1, 11, 0, 1, 14]);
});

test('a position lookup collision cannot weld distinct corners', () => {
  const position = new Float32BufferAttribute([11, 0, 0, 0, 1, 0, 0, 1, 0], 3);
  assert.deepEqual(shardIndex({ position }), [0, 1, 1]);
});

test('the crowd uses the current camera and lifted ground, including stairs and tumbling bodies', t => {
  const view = new HordeView(), point = new Vector3();
  const start = { x: 0, z: 0, r: 5 }, end = { x: 0, z: -36, r: 6, boss: true };
  raise({ P: [start, end], B: [{ a: 0, b: 1 }] });
  t.after(() => { raise(null); look(0, 0); });
  for (const aspect of [390 / 844, 568 / 320, 16 / 9]) {
    const camera = new PerspectiveCamera(48, aspect, 0.1, 120);
    for (const target of [start, end, { x: 0, z: -18 }]) {
      // The shared lift reference is deliberately a frame behind.
      look(0, target === start ? end.z : start.z);
      camera.position.set(0.2, 11, target.z + 10);
      camera.lookAt(target.x, 1, target.z);
      camera.rotateZ(0.035);
      view.set(camera, target);
      assert.ok(view.sees(target.x, 0, target.z, 1));
      assert.equal(view.sees(48, 1, target.z, 3), false);
      const ground = height(target.x, target.z);
      let visible = 0, skipped = 0;
      for (let z = target.z - 22; z <= target.z + 15; z += 2)
        for (let x = -24; x <= 24; x += 2)
          for (const y of [-3, 0, 4]) {
            const kept = view.sees(x, y, z, 3);
            if (!kept) skipped++;
            for (const [dx, dy, dz] of [[0, 0, 0], [2.5, 0, 0], [-2.5, 0, 0], [0, 2.8, 0], [0, 0, 2.5], [0, 0, -2.5]]) {
              point.set(x + dx, y + dy + height(x + dx, z + dz) - ground, z + dz).project(camera);
              if (Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) > 1) continue;
              assert.ok(kept, 'a visible body or extended limb was culled');
              visible++;
            }
          }
      assert.ok(visible > 0 && skipped > 0);
    }
  }
});
