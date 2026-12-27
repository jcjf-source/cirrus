import test from 'node:test';
import assert from 'node:assert/strict';
import { championPhase, drawChampions, lifeTrail, numberRow, plateSlot, plateSlots } from '../js/champion_plates.js';

const bounds = (width, height) => ({ left: 4, right: width - 4, top: 4, bottom: height - 4 });
function clear([x, y, w, h], limit, others) {
  assert.ok(x - w / 2 >= limit.left && x + w / 2 <= limit.right);
  assert.ok(y - h / 2 >= limit.top && y + h / 2 <= limit.bottom);
  for (const [cx, cy, bw, bh] of others) {
    assert.ok(Math.abs(x - cx) * 2 >= w + bw + 4 || Math.abs(y - cy) * 2 >= h + bh + 4);
  }
}

test('a champion gets the full plate above its head when there is room', () => {
  const [cx, cy, w, h] = plateSlot([500, 340], 248, bounds(1366, 768), []);
  assert.equal(cx, 500);
  assert.equal(cy + h / 2, 336);
  assert.equal(w, 248);
});

test('the two gate champions avoid each other, the player, a banner and the skill pad', () => {
  for (const [w, h] of [[280, 480], [320, 568], [390, 844], [568, 320], [844, 390], [1366, 768]]) {
    const limit = bounds(w, h);
    const obstacles = [[w / 2, h * 0.54, 48, 90], [w / 2, 40, w, 74], [w - 80, h - 66, 158, 126]];
    const heads = [0.23, 0.77].map(f => [w * f, h * 0.29]);
    for (const [x, y] of heads) obstacles.push([x, y + 67, 42, 112]);
    const pair = plateSlots(heads, w < 500 ? 176 : 208, limit, obstacles);
    assert.equal(pair.length, 2);
    for (const box of pair) {
      assert.ok(box, w + '×' + h);
      clear(box, limit, obstacles);
      obstacles.push(box);
    }
  }
});

test('a 320px phone has room for both gate warnings below the champions', () => {
  const limit = bounds(320, 568);
  const obstacles = [
    [84, 43, 148, 66], [239, 34, 142, 44], [64, 111, 109, 59], [160, 256, 48, 72],
    [122, 160, 64, 128], [198, 161, 64, 127], [162, 380, 52, 52], [216, 347, 54, 54],
    [184, 444, 58, 58], [122, 430, 52, 52], [288, 358, 48, 48], [240, 406, 58, 58],
    [254, 494, 88, 88], [107, 492, 52, 52], [167, 514, 58, 58],
  ];
  const pair = plateSlots([[115, 78], [205, 79]], 176, limit, obstacles);
  for (const box of pair) {
    assert.ok(box && box[2] >= 126);
    clear(box, limit, obstacles);
    obstacles.push(box);
  }
  assert.ok(pair[0][0] < 160 && pair[1][0] > 160);
});

test('use the remaining gap or omit a plate when controls occupy the whole screen', () => {
  const limit = bounds(320, 480);
  const obstacles = [[231, 240, 178, 480]];
  const slot = plateSlot([149, 115], 176, limit, obstacles);
  assert.equal(slot[2], 134);
  clear(slot, limit, obstacles);
  assert.equal(plateSlot([150, 165], 176, limit, [[160, 240, 320, 480]]), undefined);
});

test('distant champions do not require a layout read or a canvas pass', () => {
  const ui = { inset: { left: 0, right: 0, top: 0, bottom: 0 }, v: {},
    at(x, y, z) { this.px = x; this.py = 225 - y * 20; this.v.z = z; },
    lootObstacles() { assert.fail('offscreen layout'); } };
  const enemies = [[-40, 0], [360, 0], [100, 1.01], [160, -1.05]].map(([x, z]) =>
    ({ kind: 'votary', m: { h: 2.75 }, size: 1.75, x, z }));
  assert.equal(drawChampions(ui, enemies, 320, 568), undefined);
});

test('only the committed champion changes from Broken to Execution', () => {
  const left = { broke: 0.1 }, right = { broke: 2.4 };
  const action = { id: 'execute', tgt: left, fired: false };
  assert.equal(championPhase(left, null), 'broken');
  assert.equal(championPhase(left, action), 'execution');
  assert.equal(championPhase(right, action), 'broken');
  assert.equal(championPhase(left, { id: 'dodge' }), 'broken');
  action.fired = true;
  left.broke = 0;
  assert.equal(championPhase(left, action), 'guard');
});

test('lost champion life trails the red bar, carries successive hits and clears on healing', () => {
  const a = { hp: 100, max: 100 }, b = { hp: 90, max: 100 };
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8);
  near(lifeTrail(a, 0), 0);
  a.hp = 60;
  near(lifeTrail(a, 1), 0.4);
  near(lifeTrail(b, 1), 0);
  near(lifeTrail(a, 1.1), 0.4);
  near(lifeTrail(a, 1.275), 0.2);
  a.hp = 50;
  near(lifeTrail(a, 1.275), 0.3);
  near(lifeTrail(a, 1.75), 0);
  a.hp = 25;
  near(lifeTrail(a, 2), 0.25);
  a.hp = 33;
  near(lifeTrail(a, 2.01), 0);
  near(lifeTrail(a, 2.15), 0);
});

test('floating hits avoid both ribbons and stay on one side as they rise', () => {
  const plates = new Map([[1, [100, 155, 180, 42]], [2, [100, 100, 180, 42]]]);
  const row = (y, label = {}, x = 100) => numberRow(plates, label, x, y, 50, 30, 320);
  assert.equal(row(110), 63);
  assert.equal(row(148), 192);
  assert.equal(row(110, {}, 260), 110);
  const sameHit = {};
  assert.equal(row(159, sameHit), 192);
  assert.equal(row(123, sameHit), 192);
  assert.equal(row(80, sameHit), 192);
  assert.equal(row(55, sameHit), 55);
  plates.clear();
  plates.set(1, [100, 28, 180, 42]);
  assert.equal(row(22), 65);
  plates.set(1, [100, 290, 180, 42]);
  assert.equal(row(300), 253);
});
