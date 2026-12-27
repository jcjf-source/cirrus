import test from 'node:test';
import assert from 'node:assert/strict';
import { markedLane } from '../js/marked_lane.js';

function checkLane(w, len, yaw) {
  let floor;
  const mark = (shape, x, z, options) => {
    assert.equal(shape, 'line');
    floor = { x, z, ...options };
  };
  const options = { w, len, yaw, dur: 1.05 };
  const inside = markedLane(mark, 17, -9, options);
  options.yaw += 0.3;
  const at = (along, side) => inside(
    floor.x + along * Math.sin(floor.yaw) + side * Math.cos(floor.yaw),
    floor.z + along * Math.cos(floor.yaw) - side * Math.sin(floor.yaw),
  );
  assert.ok(!at(-0.01, 0));
  assert.ok(at(0.01, 0));
  assert.ok(at(len - 0.01, 0));
  assert.ok(!at(len + 0.01, 0));
  for (const side of [-1, 1]) {
    assert.ok(at(len / 2, side * (w / 2 - 0.01)));
    assert.ok(!at(len / 2, side * (w / 2 + 0.01)));
  }
  return at;
}

test('Haemuri’s reflected rays and falling shadow stop at the edges of each mark', () => {
  assert.equal(checkLane(1.5, 12, -1.8)(6, 0.9), false);
  assert.equal(checkLane(4.2, 9, 0.35)(10, 0), false);
  checkLane(3.4, 13.5, -0.5);
});

test('the violet shelter works on either side, and the Choir’s lanes stay fixed', () => {
  for (const yaw of [-Math.PI / 2, Math.PI / 2]) checkLane(3.1, 18, yaw);
  for (const yaw of [0, Math.PI, 2.7]) {
    checkLane(3.4, 9, yaw);
    checkLane(2.5, 16, yaw);
  }
});
