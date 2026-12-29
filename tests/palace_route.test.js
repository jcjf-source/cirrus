import assert from 'node:assert/strict';
import test from 'node:test';
import { practiceCrew } from '../js/practice.js';
import { NODES } from '../js/atlas.js';
import { PALETTES } from '../js/data.js';
import { walkVoyage, walkSite, walkUrl } from '../js/explore.js';
import { fetchHall, hallLayout } from '../js/painted_stages.js';
import { stagesFor, stageVoyage } from '../js/realm_stages.js';
import { onFloor, clampToLand, onCrossing } from '../js/footprint.js';
import { paintedView } from '../js/lookout.js';
import { Vector3, PerspectiveCamera } from '../js/three.js';
import { plan, GATE } from '../js/palace/route.js';
import { palaceMap } from '../js/palace/map.js';
import { runs, obstacle } from '../js/palace/bounds.js';
import { doorAngle, hinge, LEAF, THICK } from '../js/palace/hinge.js';

const stages = stagesFor('ivory');
const palace = () => plan(stages, 'causeway');
const epsilon = 1e-6;
const close = (x, y) => assert.ok(Math.abs(x - y) < epsilon, x + ' vs ' + y);

test('the 12 existing chart addresses select the palace, with mission rooms and the original walk still available', async () => {
  assert.equal(stages.length, 12);
  const { account } = practiceCrew('duel');
  const before = JSON.stringify(account);
  for (const { slug, node, title } of stages) {
    const v = stageVoyage(account, 'ivory', slug),
      m = stageVoyage(account, 'ivory', slug, true);
    assert.equal(v.hall, slug);
    assert.equal(v.stage, null);
    assert.equal(v.pal, 'palace');
    assert.equal(m.hall, null);
    assert.equal(m.stage, slug);
    assert.equal(m.pal, NODES[node].pal);
    assert.ok(v.walk && m.walk);
    assert.equal(await fetchHall(v), true);
    const lay = hallLayout(v);
    assert.equal(lay.hall, slug);
    assert.equal(lay.name, title);
    assert.equal(lay.court, NODES[node].boss);
    assert.equal(lay.P[lay.start].stage, slug);
    assert.equal(lay.P[lay.ring].boss, !!lay.court);
    assert.equal(lay.P[lay.ring].main, true);
    assert.ok(lay.rooms.includes(lay.start) && lay.rooms.includes(lay.ring));
    for (const mission of [true, false]) {
      const q = new URLSearchParams(walkUrl('ivory', null, null, false, 'overlook', 'huntsman', slug, mission));
      assert.equal(q.get('class'), 'huntsman');
      assert.equal(q.get('stage'), slug);
      assert.equal(q.has('mission'), mission);
      assert.equal(q.get('look'), mission ? '' : 'overlook');
    }
  }
  const walk = walkVoyage(account, walkSite('ivory'));
  assert.equal(walk.pal, 'ivory');
  assert.equal(walk.hall, null);
  assert.equal(PALETTES[walk.pal].style, 'ivory');
  assert.equal(stageVoyage(account, 'ivory', 'constructor'), null);
  await assert.rejects(fetchHall({ realm: 'ivory', hall: '../unknown' }));
  assert.equal(JSON.stringify(account), before);
});

test('two distinct aisles both come back through the single pair of doors', () => {
  const lay = palace();
  const { P, B, byRole: r } = lay;
  assert.equal(P.length, 27);
  assert.equal(B.length, 32);
  assert.equal(P.filter(p => p.boss).length, 5);
  assert.equal(new Set(P.map(p => p.stop)).size, P.length);
  assert.equal(P.filter(p => p.role === 'seat').length, 1);
  assert.equal(P.filter(p => p.role === 'doors').length, 1);
  const neighbours = i => B.filter(b => b.a === i || b.b === i).map(b => (b.a === i ? b.b : b.a));
  const seen = new Set([lay.start]);
  for (const i of seen) for (const n of neighbours(i)) seen.add(n);
  assert.equal(seen.size, P.length);
  for (const path of [
    ['entry', 'sentries', 'nave', 'seat'],
    ['seat', 'parade', 'chapel', 'fan', 'doors', 'seal'],
    ['seat', 'blades', 'lists', 'gauge', 'doors', 'seal'],
    ['chapel', 'west', 'sentries', 'east', 'lists'],
    ['doors', 'gallery', 'board', 'jury', 'seal'],
    ['seat', 'witnesses', 'harness', 'review', 'parade'],
  ]) {
    for (let j = 1; j < path.length; j++) assert.ok(neighbours(r[path[j - 1]].index).includes(r[path[j]].index));
  }
  for (const p of P) assert.ok(onFloor(p, p.x + p.enter[0], p.z + p.enter[1], 0.5), p.stop);
  assert.equal(lay.selectStage(lay, 'warrant'), true);
  assert.equal(lay.start, r.board.index);
  assert.equal(lay.ring, r.jury.index);
  assert.equal(lay.selectStage(lay, 'unknown'), false);
  assert.equal(lay.hall, 'warrant');
  assert.equal(lay.P, P);
});

test('rails stop precisely at square bridge mouths and every footway is contiguous', () => {
  const lay = palace(),
    { P, B, ground } = lay;
  for (const p of P) {
    let missing = 0,
      expected = 0;
    for (const q of p.hull) {
      const walls = runs(p, q, B);
      missing += q.hi - q.lo - walls.reduce((sum, [a, b]) => sum + b - a, 0);
      for (const [a, b] of walls) assert.ok(a >= q.lo - epsilon && b <= q.hi + epsilon && b > a, p.role);
    }
    for (const b of B) if (b.a === p.index || b.b === p.index) expected += 2 * b.w;
    close(missing, expected);
  }
  for (const b of B) {
    const { s0, s1, parts, A, d, w } = b;
    const [x, z] = d;
    assert.ok(s1 > s0 && w >= 1.8);
    close(parts[0][0], s0);
    close(parts.at(-1)[1], s1);
    close(parts[0][2], P[b.a].y);
    close(parts.at(-1)[3], P[b.b].y);
    for (const [j, [lo, hi, y0, y1]] of parts.entries()) {
      if (j) {
        close(parts[j - 1][1], lo);
        close(parts[j - 1][3], y0);
      }
      assert.ok(Math.abs(y1 - y0) <= 0.5 * (hi - lo) + epsilon);
      for (let i = 0; i <= 10; i++)
        for (const offset of [0, w - 0.51, 0.51 - w]) {
          const u = lo + ((hi - lo) * i) / 10;
          const pt = { x: A[0] + x * u + z * offset, z: A[1] + z * u - x * offset };
          close(ground(pt.x, pt.z), y0 + ((y1 - y0) * i) / 10);
          assert.ok(onCrossing(lay, pt.x, pt.z, 0.5));
          assert.deepEqual(clampToLand(lay, { ...pt }, 0.5), pt);
        }
    }
  }
});

test('the player stays in frame on a phone and on a widescreen monitor, including the high landings', () => {
  const { P, stages } = palace();
  for (const { start, view } of stages.values())
    for (const [w, h] of [
      [390, 844],
      [1366, 768],
    ]) {
      const camera = new PerspectiveCamera(42, w / h, 0.5, 420),
        p = P[start];
      paintedView(camera, view.shot, 0, 0, 0);
      camera.updateMatrixWorld();
      for (const y of [0, 1.8, 2.55]) {
        const v = new Vector3(p.x + p.enter[0], p.y + y, p.z + p.enter[1]).project(camera);
        assert.ok(Math.abs(v.x) < 0.03 && Math.abs(v.y) < 0.84 && v.z < 1, p.stop);
      }
      if (p.role === 'blades') {
        // Both stories of the rear cage should fit in the arrival shot.
        for (const x of [-13, 1])
          for (const y of [0, 15]) {
            const v = new Vector3(p.x + x, p.y + y, p.z + 22).project(camera);
            assert.ok(Math.abs(v.x) < 0.96 && Math.abs(v.y) < 0.95 && v.z < 1);
          }
      }
      const eye = view.overlook();
      for (const n of [100, -100, 0]) {
        eye.turn(n, n);
        eye.zoom(n);
        eye.frame(camera);
        assert.ok(camera.position.toArray().every(Number.isFinite));
        assert.ok(camera.position.y > p.y);
        assert.ok(!camera.view.enabled && camera.fov > 0 && camera.fov < 149);
      }
    }
});

test('all close-ups have a stable address and can pan, zoom and reset on either screen', () => {
  const keys = new Set();
  for (const { slug, view } of palace().stages.values()) {
    assert.ok(view.details.length >= 2);
    for (const { id, label } of view.details) {
      assert.ok(label && id && !keys.has(id));
      keys.add(id);
      const mode = 'detail-' + id;
      const url = new URLSearchParams(walkUrl('ivory', null, null, false, mode, 'gladiator', slug));
      assert.equal(url.get('look'), mode);
      assert.equal(url.get('stage'), slug);
      const lens = view.overlook(id);
      assert.equal(lens.detail, id);
      for (const a of [390 / 844, 1366 / 768]) {
        const cam = new PerspectiveCamera(40, a, 0.5, 420);
        for (const direction of [0, 100, -200]) {
          lens.turn(direction, direction);
          lens.frame(cam);
          const f = cam.fov;
          lens.toggleZoom();
          lens.frame(cam);
          assert.ok(cam.fov < f && f < 130 && cam.fov > 10 && cam.position.toArray().every(Number.isFinite));
          lens.toggleZoom();
        }
      }
    }
    assert.equal(view.overlook('no-such-view').detail, undefined);
  }
  const normal = new URLSearchParams(
    walkUrl('ivory', null, null, false, 'detail-visors', 'gladiator', 'causeway', true)
  );
  assert.equal(normal.get('look'), '');
});

test('flat and rounded obstacle contacts work from inside, along faces and on a rotating gate', () => {
  const b = obstacle(2, 4, 8, 4, Math.PI / 2);
  close(b.distance(2, 4), -2);
  close(b.distance(5, 9), Math.SQRT2);
  for (const pt of [
    { x: 2, z: 4 },
    { x: 4.1, z: 8.2 },
    { x: 3.999, z: 3.99 },
  ]) {
    b.constrain(pt, 0.4);
    close(b.distance(pt.x, pt.z), 0.4);
  }
  close(doorAngle(GATE - 20), 0);
  close(doorAngle(GATE + 1), Math.PI / 2);
  const body = hinge(LEAF, GATE, LEAF, THICK, 1, Math.PI);
  for (let j = 0; j <= 90; j++) {
    const angle = (j * Math.PI) / 180;
    body.turn(Math.PI + angle);
    const pt = { x: LEAF - 0.5 * LEAF * Math.cos(angle), z: GATE + 0.5 * LEAF * Math.sin(angle) };
    close(body.distance(pt.x, pt.z), -THICK / 2);
  }
  close(2 * body.distance(0, GATE + 4), 13.6);
});

test('the visitor map and the still gallery share all 27 landing outlines and the same bearings', () => {
  const { P, B } = palace();
  const player = { x: -1, z: 46 };
  const map = palaceMap(P, B, { player, hall: 'causeway', yaw: Math.PI / 2, lineTo: [{ x: 0, z: -80 }] });
  const book = palaceMap(P, B, { book: true });
  assert.equal(map.match(/data-step="/g).length, P.length);
  assert.equal(map.match(/class="room walk-active"/g).length, 4);
  assert.equal(book.match(/role="button"/g).length, P.length);
  assert.equal(book.match(/tabindex="0"/g).length, P.length);
  assert.doesNotMatch(book, /data-step=|class="walk-you"/);
  assert.match(map, /translate\(-1 46\) rotate\(-90\)/);
  assert.match(map, /M-1,46L0,-80/);
  assert.doesNotMatch(map + book, /NaN|undefined/);
  for (const p of P) {
    const label = '<title>' + (p.index + 1) + ' · ' + p.stop + '</title>';
    assert.ok(book.includes(label) && map.includes(label));
  }
  assert.deepEqual(map.match(/class="iv-stone" d="[^"]+"/g), book.match(/class="iv-stone" d="[^"]+"/g));
});
