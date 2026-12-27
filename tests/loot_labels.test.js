import test from 'node:test';
import assert from 'node:assert/strict';
import { placeLoot } from '../js/loot_labels.js';

const bounds = { left: 8, right: 382, top: 72, bottom: 830 };

test('the first nameplate fits at either screen edge and retains the real text width', () => {
  assert.deepEqual(placeLoot(6, 260, 178, bounds, []), [97, 260, 178, 20]);
  assert.deepEqual(placeLoot(379, 260, 222, bounds, []), [271, 260, 222, 20]);
  assert.equal(placeLoot(200, 260, 380, bounds, []), undefined);
});

test('crowded drops leave the hero, navigation marker, hands and previous names clear', () => {
  const blocked = [[185, 450, 84, 150], [260, 720, 240, 240], [195, 105, 260, 30]];
  let count = 0;
  for (let i = 0; i < 95; i++) {
    const item = placeLoot(12 + i * 79 % 367, 69 + i * 133 % 762, 90 + i * 19 % 148, bounds, blocked);
    if (!item) continue;
    const [x, y, width, height] = item;
    assert.ok(x - width / 2 >= bounds.left && x + width / 2 <= bounds.right);
    assert.ok(y - height / 2 >= bounds.top && y + height / 2 <= bounds.bottom);
    for (const [bx, by, w, h] of blocked)
      assert.ok(Math.abs(y - by) >= (height + h) / 2 || Math.abs(x - bx) >= (width + w) / 2);
    blocked.push(item);
    count++;
  }
  assert.ok(count > 12);
  assert.equal(placeLoot(190, 400, 114, bounds, [[195, 420, 390, 840]]), undefined);
});
