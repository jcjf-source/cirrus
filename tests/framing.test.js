import test from 'node:test';
import assert from 'node:assert/strict';
import { courtDistance, framePlayer, playFrame, SIGHT } from '../js/framing.js';

// Project a point through the same perspective view as the renderer.
function project(p, look, distance, pitch, fov, aspect) {
  const y = distance * Math.sin(pitch), z = distance * Math.cos(pitch);
  const angle = Math.atan2(y - SIGHT, z), dx = p.x - look.x, dz = look.z + z - p.z;
  const focal = 2 * (y * Math.sin(angle) + dz * Math.cos(angle)) * Math.tan(fov * Math.PI / 360);
  return [0.5 + dx / (focal * aspect), 0.5 + (y * Math.cos(angle) - dz * Math.sin(angle)) / focal];
}

test('a retreat or roll cannot take the player behind the touch pad in either hand', () => {
  const p = { x: 91, z: 62 };
  for (const [w, h] of [[320,568], [390,844], [568,320], [844,390], [1024,768]]) {
    for (const left of [true, false]) {
      const frame = playFrame(w, h, true, left, { left: 24, right: 18, bottom: 22 });
      for (const signX of [-1, 1]) for (const signZ of [-1, 1]) {
        const look = { x: p.x + signX * 100, z: p.z + signZ * 100 };
        framePlayer(look, p, frame, 22, 0.9, 48, w / h);
        const [x, y] = project(p, look, 22, 0.9, 48, w / h);
        assert.ok(x >= frame.left - 1e-8 && x <= frame.right + 1e-8);
        assert.ok(y >= frame.top - 1e-8 && y <= frame.bottom + 1e-8);
        if (h > w) assert.ok((1 - y) * h >= 285);
        else assert.ok((left ? x : 1 - x) * w >= (left ? 280 : 274) - 1e-8);
      }
    }
  }
});

test('the camera pulls back in a distant court and stays close during melee and entrances', () => {
  const b = { m: { h: 6 }, size: 1, x: 0, z: -3 };
  const frame = playFrame(320, 568, true, false);
  const distance = (x, z) => courtDistance(25, frame, b, { x, z }, 0.9, 48, 320 / 568);
  assert.equal(distance(0, -1), 25);
  assert.ok(distance(0, 7) > 30);
  assert.equal(distance(30, 0), 33.5);
  b.desc = 1;
  assert.equal(distance(0, 8), 25);
});

test('ordinary tracking keeps the original framing when inside the safe region', () => {
  const look = { x: 4, z: -3 }, p = { x: 5, z: -1 };
  framePlayer(look, p, playFrame(1366, 768, false, false), 19, 0.9, 42, 1366 / 768);
  assert.deepEqual(look, { x: 4, z: -3 });
});
