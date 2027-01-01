import test from 'node:test';
import assert from 'node:assert/strict';
import { FAR, NEAR, OVERHEAD, VIEW_KEY, isResting, leaning, readView, restingView, roomier, saveView, tidyView, tiltBy, twoFingers, zoomBy } from '../js/camera_view.js';
import { framePlayer, playFrame, SIGHT } from '../js/framing.js';

test('the tilt runs from each realm\'s own angle to overhead and never past either', () => {
  for (const pitch of [0.63, 0.76, 0.9]) {
    assert.equal(leaning(pitch, 0), pitch);
    assert.ok(Math.abs(leaning(pitch, 1) - OVERHEAD) < 1e-12);
  }
  assert.ok(OVERHEAD < Math.PI / 2);
  assert.equal(tiltBy(restingView(), -3).tilt, 0);
  assert.equal(tiltBy(restingView(), 3).tilt, 1);
  assert.equal(zoomBy(restingView(), 9).zoom, FAR);
  assert.equal(zoomBy(restingView(), 0.01).zoom, NEAR);
});

test('the view stays on the device and damaged or blocked storage gives the resting one', () => {
  const saved = {}, storage = { getItem: k => saved[k] ?? null, setItem: (k, v) => { saved[k] = v; } };
  assert.ok(isResting(readView(storage)));
  saveView({ tilt: 0.5, zoom: 1.2 }, storage);
  assert.deepEqual(readView(storage), { tilt: 0.5, zoom: 1.2 });
  for (const raw of ['{', 'null', '4', '{"tilt":"up","zoom":null}', '[]']) {
    saved[VIEW_KEY] = raw;
    assert.deepEqual(readView(storage), restingView());
  }
  assert.deepEqual(tidyView({ tilt: 7, zoom: -2 }), { tilt: 1, zoom: NEAR });
  const blocked = { getItem() { throw Error(); }, setItem() { throw Error(); } };
  assert.deepEqual(readView(blocked), restingView());
  assert.doesNotThrow(() => saveView(restingView(), blocked));
});

test('the resting view stands further back than before, and least so on a short phone', () => {
  assert.ok(roomier(false, 768) > 1);
  assert.ok(roomier(true, 390) > 1 && roomier(true, 390) < roomier(true, 844));
});

test('at every tilt and zoom the hero stays clear of the pad', () => {
  const p = { x: 91, z: 62 };
  for (const [w, h] of [[320,568], [390,844], [844,390], [1366,768]]) for (const left of [true, false])
    for (const tilt of [0, 0.5, 1]) for (const zoom of [NEAR, 1, FAR]) {
      const frame = playFrame(w, h, w < 1200, left, { left: 24, right: 18, bottom: 22 });
      const pitch = leaning(0.76, tilt), D = 22 * zoom, fov = 46;
      for (const s of [-100, 100]) {
        const look = { x: p.x + s, z: p.z + s };
        framePlayer(look, p, frame, D, pitch, fov, w / h);
        const y = D * Math.sin(pitch), z = D * Math.cos(pitch), a = Math.atan2(y - SIGHT, z), dz = look.z + z - p.z;
        const f = 2 * (y * Math.sin(a) + dz * Math.cos(a)) * Math.tan(fov * Math.PI / 360);
        const sx = 0.5 + (p.x - look.x) / (f * w / h), sy = 0.5 + (y * Math.cos(a) - dz * Math.sin(a)) / f;
        assert.ok(sx >= frame.left - 1e-8 && sx <= frame.right + 1e-8, `x ${sx}`);
        assert.ok(sy >= frame.top - 1e-8 && sy <= frame.bottom + 1e-8, `y ${sy}`);
      }
    }
});

test('two fingers put down together tilt or zoom, each only once it is meant', () => {
  const pair = twoFingers();
  assert.equal(pair.down(1, 100, 400, 0), false);
  assert.equal(pair.down(2, 200, 400, 90), true);
  assert.deepEqual(pair.move(1, 100, 396), { tilt: 0, zoom: 1 });
  let tilt = 0, zoom = 1;
  for (let y = 390; y >= 300; y -= 10) for (const id of [1, 2]) {
    const c = pair.move(id, id * 100, y);
    tilt += c.tilt;
    zoom *= c.zoom;
  }
  assert.ok(tilt < -60);
  assert.equal(zoom, 1);
  pair.move(1, 60, 300);
  const c = pair.move(2, 260, 300);
  assert.ok(c.zoom < 1, 'spreading comes closer');
  pair.up(1);
  assert.equal(pair.active, false);
  assert.equal(pair.move(2, 0, 0), null);
});

test('a stray second thumb never takes the stick away from a hero on the move', () => {
  const pair = twoFingers();
  pair.down(1, 100, 400, 0);
  assert.equal(pair.down(2, 300, 400, 600), false, 'late');
  pair.drop();
  pair.down(1, 100, 400, 0);
  pair.move(1, 140, 400);
  assert.equal(pair.down(2, 300, 400, 100), false, 'already walking');
  assert.equal(pair.active, false);
});
