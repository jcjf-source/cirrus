import test from 'node:test';
import assert from 'node:assert/strict';
import { boardingFrame, courtDistance, filmFrame, framePlayer, playFrame, SIGHT } from '../js/framing.js';
import { entranceDistance } from '../js/telegraph.js';

// Project a point through the same perspective view as the renderer.
function project(p, look, distance, pitch, fov, aspect) {
  const y = distance * Math.sin(pitch), z = distance * Math.cos(pitch);
  const angle = Math.atan2(y - SIGHT, z), dx = p.x - look.x, dz = look.z + z - p.z;
  const dy = y - (p.y || 0);
  const focal = 2 * (dy * Math.sin(angle) + dz * Math.cos(angle)) * Math.tan(fov * Math.PI / 360);
  return [0.5 + dx / (focal * aspect), 0.5 + (dy * Math.cos(angle) - dz * Math.sin(angle)) / focal];
}

test('the airship enters the frame with the hero clear of either pad as boarding opens', () => {
  const dock = [35, 1.2, -78];
  for (const [w, h] of [[320,568], [390,844], [568,320], [844,390], [1024,768], [1366,768]]) {
    const aspect = w / h, port = Math.max(0, Math.min(0.7, 1.2 - aspect));
    for (const left of [true, false]) {
      const frame = playFrame(w, h, w < 1200, left, { left: 24, right: 18, bottom: 22 });
      for (const [pitch, angle] of [[0.76, 40], [0.9, 42], [0.63, 43]]) {
        const fov = angle + port * 9;
        for (const dz of [-4, -2, 0, 2, 4]) {
          const p = { x: dock[0] - Math.sqrt(7.5 ** 2 - dz ** 2), z: dock[2] + dz };
          const { lead, span } = boardingFrame(frame, p, dock);
          const distance = Math.max(13.5, span / (2 * aspect * Math.tan(fov * Math.PI / 360)));
          const look = { x: p.x + lead, z: p.z + port * 2.6 };
          framePlayer(look, p, frame, distance, pitch, fov, aspect);
          const [x, y] = project(p, look, distance, pitch, fov, aspect);
          assert.ok(x >= frame.left - 1e-8 && x <= frame.right + 1e-8);
          assert.ok(y >= frame.top - 1e-8 && y <= frame.bottom + 1e-8);
          const [hull] = project({ x: dock[0], y: dock[1], z: dock[2] }, look, distance, pitch, fov, aspect);
          assert.ok(hull > x && hull < 0.96, `hull ${hull} at ${w}×${h}, pitch ${pitch}, approach ${dz}`);
        }
      }
    }
  }
});

test('the camera releases smoothly on a detour with no snap at the boarding threshold', () => {
  const frame = playFrame(390, 844, true, false);
  const shot = x => boardingFrame(frame, { x: 0, z: 0 }, [x, 1.2, 0]);
  assert.equal(shot(18), undefined);
  assert.equal(shot(-2), undefined);
  assert.ok(shot(16.99).span < 0.001);
  assert.ok(shot(12).lead > 0 && shot(12).lead < shot(8).lead);
  assert.deepEqual(shot(7.51), shot(7.49));
});

test('only a locked reverse angle cuts on impact, then returns around the subject', () => {
  const shot = [7, 2, -14, 7, 4, -10];
  const film = { t: 0, dur: 4, tin: 0.4, tout: 0.8 };
  assert.equal(filmFrame({ ...film }, shot, 12).weight, 0);
  assert.equal(filmFrame({ ...film, lock: true }, [7, 2, 0, 7, 4, -10], 12).weight, 0);
  film.lock = true;
  assert.equal(filmFrame(film, shot, 12).weight, 1);
  for (let i = 0; i <= 40; i++) {
    film.t = 3.2 + i / 50;
    const { weight, offset } = filmFrame(film, shot, 12);
    if (weight < 1) assert.ok(Math.hypot(offset.x, offset.z) >= 4);
  }
  assert.deepEqual(filmFrame(film, shot, 12), { weight: 0, offset: { x: 0, z: 12 } });
});

test('a moving reverse shot cannot flip to the opposite arc at a half turn', () => {
  const film = { t: 3.6, dur: 4, tin: 0.4, tout: 0.8, lock: true };
  const offset = x => filmFrame(film, [x, 2, -10, 0, 4, 0], 17).offset;
  const before = offset(0.01), after = offset(-0.01);
  assert.ok(Math.abs(before.x - after.x) < 0.02 && Math.abs(before.z - after.z) < 0.02);
});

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

test('a distant court leaves room for the boss title and the opening line', () => {
  const p = { x: 0, z: 0 };
  const b = { x: -6, z: -15, m: { h: 5.25, root: { position: { y: 0 } } }, size: 1, fight: {} };
  for (const [w, h] of [[320,568], [390,844], [568,320], [844,390], [1366,768]]) {
    const aspect = w / h, port = Math.max(0, Math.min(0.7, 1.2 - aspect));
    for (const left of [true, false]) {
      const frame = playFrame(w, h, w < 1200, left).entrance;
      for (const [pitch, angle] of [[0.76, 40], [0.9, 42]]) {
        const fov = angle + port * 9;
        const distance = entranceDistance(b, 19 + port * 9, p, pitch, fov, frame);
        const look = { x: -2.5, z: -7.5 };
        framePlayer(look, p, frame, distance, pitch, fov, aspect);
        const [x, y] = project(p, look, distance, pitch, fov, aspect);
        const [bx, by] = project({ ...b, y: 3.3 }, look, distance, pitch, fov, aspect);
        assert.ok(x >= frame.left - 1e-8 && x <= frame.right + 1e-8);
        assert.ok(y <= frame.bottom + 1e-8);
        assert.ok(bx > 0 && bx < 1 && by > frame.title, `boss at ${bx}, ${by} on ${w}×${h}`);
        if (h === 844) assert.ok((1 - y) * h >= 325);
        if (w === 1366) assert.ok((1 - y) * h >= 221);
      }
    }
  }
});

test('ordinary tracking keeps the original framing when inside the safe region', () => {
  const look = { x: 4, z: -3 }, p = { x: 5, z: -1 };
  framePlayer(look, p, playFrame(1366, 768, false, false), 19, 0.9, 42, 1366 / 768);
  assert.deepEqual(look, { x: 4, z: -3 });
});
