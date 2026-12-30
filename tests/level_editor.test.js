import test from 'node:test';
import assert from 'node:assert/strict';
import { bounds, contains, dist, polygon, reshape, simple } from '../js/editor/geometry.js';
import {
  attachWall,
  blank,
  box,
  byId,
  clonePlan,
  copies,
  endpoints,
  line,
  marker,
  origin,
  pin,
  remove,
  resizeContents,
  room,
  translate,
  waxworks,
} from '../js/editor/plan.js';
import { clearLine, compile, height, move, spawn, walkable } from '../js/editor/floor.js';
import { audit, survey } from '../js/editor/survey.js';
import { decode, openFile } from '../js/editor/storage.js';
import { frame, toScreen, toWorld, zoomAt } from '../js/editor/viewport.js';
import { advance, health, restart, trial } from '../js/editor/trial.js';

const point = (x, y) => ({ x, y });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-5, `Expected ${a} near ${b}`);
const samePoint = (a, b) => near(dist(a, b), 0);
const plan = (...items) => ({ ...blank('Blockout'), items });
const linked = (a, b, type = 'corridor', width = 8) => line(type, pin(a), pin(b), width);

test('the Waxworks starter preserves the design measurements and its walkable main route', () => {
  const stops = [
    [0, 0],
    [0, -54],
    [48, -110],
    [66, -179],
    [32, -240],
    [-22, -290],
    [-22, -351],
    [-22, -412],
    [127, -179],
    [60, -54],
    [10, -179],
    [-27, -219],
    [32, -293],
  ];
  const doc = decode(waxworks()),
    report = survey(doc);
  assert.equal(report.rooms, stops.length);
  assert.equal(report.floor.roads.length, 15);
  assert.deepEqual(report.issues, []);
  assert.deepEqual(audit(report), []);
  assert.ok(report.direct > 412 && report.direct < 413);
  assert.ok(report.main > 465 && report.main < 467);
  report.floor.rooms.forEach((c, i) => {
    samePoint(c.center, point(...stops[i]));
    assert.ok(walkable(report.floor, c.center));
  });
  // Traverse the authored main route with the same stepped motion as playtest.
  let p = report.start;
  for (let i = 1; i <= 7; i++) {
    const q = report.floor.rooms[i].center;
    p = move(report.floor, p, point(q.x - p.x, q.y - p.y));
    samePoint(p, q);
  }
  assert.ok(height(report.floor, p) > 6);
  samePoint(p, report.end);
  doc.items[1].name = 'My workshop';
  assert.notEqual(waxworks().items[1].name, doc.items[1].name);
});

test('metric framing, zoom under the cursor and world/screen conversions agree', () => {
  const v = { w: 1440, h: 810 };
  const extent = bounds([point(-100, -400), point(50, 0)]);
  frame(v, extent, 60);
  near(toScreen(v, point(0, -400)).y, 60);
  const q = point(273, 604),
    p = toWorld(v, q);
  zoomAt(v, q, v.zoom * 3);
  samePoint(toScreen(v, p), q);
  samePoint(toWorld(v, q), p);
});

test('freeform rooms preserve a concave recess and have an interior origin', () => {
  const corners = [
    [0, 0],
    [18, 0],
    [18, 20],
    [14, 20],
    [14, 4],
    [4, 4],
    [4, 20],
    [0, 20],
  ].map(p => point(...p));
  const r = Object.assign(room(0, 0), reshape(corners, 28));
  assert.ok(simple(polygon(r)));
  assert.ok(contains(corners, origin(r)));
  polygon(r).forEach((p, i) => samePoint(p, corners[i]));
  const f = compile(plan(r));
  assert.ok(!walkable(f, point(9, 8)));
  assert.ok(walkable(f, point(2, 14)));
  assert.ok(!simple([point(0, 0), point(6, 5), point(6, 0), point(0, 4)]));
});

test('rotating and dragging a room carries its partitions and pins and stretches the attached bridge', () => {
  const a = room(0, 0, 20, 20),
    b = room(50, 0, 20, 20);
  const bridge = linked(a, b, 'bridge');
  const wall = line('wall', point(-10, 2), point(10, 2));
  const door = Object.assign(box('door', 3, 2, 4, 1), { parent: a.id });
  const enemy = marker('enemy', 0, -5, a.id);
  const doc = plan(a, b, bridge, wall, door, enemy);
  attachWall(doc, wall);
  const original = clonePlan(doc);
  a.angle = 90;
  resizeContents(doc, original.items[0], a);
  translate(doc, new Set([a.id]), point(2, -10));
  samePoint(door, point(0, -7));
  near(door.angle, 90);
  samePoint(enemy, point(7, -10));
  const index = byId(doc);
  const [u, v] = endpoints(wall, index);
  samePoint(u, point(0, -20));
  samePoint(v, point(0, 0));
  samePoint(endpoints(bridge, index)[0], point(2, -10));
  samePoint(endpoints(bridge, index)[1], b);
  assert.equal(original.items[0].angle, 0);
  samePoint(original.items[5], point(0, -5));
  remove(doc, new Set([a.id]));
  assert.equal(bridge.a.room, undefined);
  samePoint(bridge.a, point(2, -10));
  assert.equal(bridge.b.room, b.id);
  assert.ok(!doc.items.includes(wall));
  assert.doesNotThrow(() => decode(doc));
});

test('duplicate remaps internal links without duplicating start and exit or sharing mutable arrays', () => {
  const left = room(-20, 0),
    right = room(30, 0);
  const doc = plan(
    left,
    right,
    linked(left, right),
    marker('enemy', 5, 0, right.id),
    marker('start', -20, 0, left.id),
    marker('exit', 30, 0, right.id),
  );
  const copy = copies(doc, new Set([left.id, right.id]), point(1, 52));
  assert.equal(copy.length, 4);
  assert.equal(copy[2].a.room, copy[0].id);
  assert.equal(copy[2].b.room, copy[1].id);
  assert.equal(copy[3].parent, copy[1].id);
  copy[0].refs.push({ builtin: 'waxworks' });
  assert.equal(left.refs.length, 0);
  doc.items.push(...copy);
  assert.doesNotThrow(() => decode(doc));
  const s = survey(doc);
  assert.equal(s.rooms, 4);
  assert.equal(s.unlinked.length, 2);
});

test('flush room seams and a door admit the player, solid walls block a sprint', () => {
  const a = room(0, 0, 24, 24),
    b = room(24, 0, 24, 24);
  const from = marker('start', 0, 0),
    to = marker('exit', 24, 0);
  const doc = plan(a, b, from, to);
  const delta = point(24, 0);
  let f = compile(doc);
  assert.ok(clearLine(f, from, to));
  samePoint(move(f, from, delta), to);
  const wall = line('wall', point(12, -12), point(12, 12), 0.6);
  doc.items.push(wall);
  f = compile(doc);
  assert.ok(move(f, from, delta).x < 11.3);
  assert.ok(!clearLine(f, from, to));
  assert.ok(audit(survey(doc)).some(i => i.id === to.id));
  const door = Object.assign(box('door', 12, 0, 4, 1.3), { angle: 90 });
  doc.items.push(door);
  f = compile(doc);
  assert.equal(f.walls.length, 2);
  samePoint(move(f, from, delta), to);
  assert.ok(!walkable(f, point(12, 2.1)));
  assert.deepEqual(audit(survey(doc)), []);
  door.w = 1.6;
  assert.ok(clearLine(compile(doc), from, to));
  assert.ok(!clearLine(compile(doc), from, to, 0.84));
  assert.ok(survey(doc).issues.some(i => i.id === door.id));
  door.w = 1.8;
  assert.ok(clearLine(compile(doc), from, to, 0.84));
  door.w = 0.9;
  assert.ok(!clearLine(compile(doc), from, to));
});

test('scenery clearance, blocked spawn and the non-solid option agree with the 3D floor', () => {
  const r = room(0, 0, 32, 24),
    zone = box('zone', 7, 0, 4, 12);
  r.clear = 16;
  const doc = plan(r, zone);
  const s = survey(doc);
  near(s.free.get(r.id), 10);
  assert.ok(s.issues.some(i => i.id === r.id));
  assert.ok(!walkable(s.floor, zone));
  assert.ok(walkable(s.floor, spawn(s.floor, zone)));
  zone.solid = false;
  near(survey(doc).free.get(r.id), 24);
  zone.solid = true;
  zone.w = zone.h = 100;
  assert.equal(spawn(compile(doc), r), null);
  assert.throws(() => trial(doc, survey(doc)), /clear floor/);
});

test('a stair reaches the next floor between the thresholds, including in reverse', () => {
  const left = room(-20, 0, 20, 20),
    right = room(20, 0, 20, 20);
  right.level = 3.4;
  const road = linked(left, right, 'stairs');
  const doc = plan(left, right, road);
  for (let i = 0; i < 2; i++) {
    const s = survey(doc),
      f = s.floor;
    assert.equal(f.roads[0].steps, 20);
    for (const [x, h] of [
      [-20, 0],
      [-8, 0],
      [0, 1.7],
      [8, 3.4],
      [20, 3.4],
    ])
      near(height(f, point(x, 0)), h);
    assert.ok(s.main > 40 && s.main < 41);
    samePoint(move(f, left, point(40, 0)), right);
    [road.a, road.b] = [road.b, road.a];
  }
});

test('shortcuts count towards the shortest route separately from main connections', () => {
  const a = room(-40, 0, 15, 15),
    b = room(0, -30, 15, 15),
    c = room(40, 0, 15, 15);
  const side = Object.assign(linked(a, c), { way: 'secret' });
  const s = survey(plan(a, b, c, linked(a, b), linked(b, c), side));
  near(s.main, 100);
  near(s.shortest, 80);
  near(s.direct, 80);
});

test('project round trip preserves art and notes, isolates imported IDs and rejects broken plans', async () => {
  const original = decode(waxworks());
  original.items[2].refs.push({ name: 'Image', src: 'data:image/png;base64,YXJ0' });
  original.items[2].notes = 'An alcove by the exit.\nTwo lanterns.';
  const blob = new Blob([JSON.stringify(original)]);
  const imported = await openFile(blob);
  assert.notEqual(imported.id, original.id);
  assert.deepEqual({ ...imported, id: original.id }, original);
  const bad = mutate => {
    const doc = clonePlan(original);
    mutate(doc);
    assert.throws(() => decode(doc));
  };
  bad(d => {
    d.items[0].level = NaN;
  });
  bad(d => {
    d.items[1].id = d.items[0].id;
  });
  bad(d => {
    d.items[0].refs.push({ name: 'Link', src: 'https://example.invalid/image.jpg' });
  });
  bad(d => {
    d.items.find(p => p.a).a.room = 'missing';
  });
  bad(d => {
    d.items.push(marker('start', 1, 2));
  });
  bad(d => {
    d.version = 300;
  });
  await assert.rejects(openFile(new Blob(['broken'])), /JSON/);
});

test('the playtest shares normal movement speed and dodge travel, and never mutates the drawing', () => {
  const doc = waxworks(),
    before = clonePlan(doc);
  const s = survey(doc),
    t = trial(doc, s);
  assert.equal(t.foes.length, 13);
  for (let i = 0; i < 60; i++) advance(t, { motion: point(0, -1) }, 1 / 60);
  near(t.metres, 6.1);
  for (let i = 0; i < 30; i++) advance(t, { dodge: i === 0 }, 1 / 60);
  near(t.metres, 6.1 + 13.5 * 0.44 * (1 - 0.55 / 2));
  for (let i = 0; i < 430; i++) advance(t, { motion: point(0, -1) }, 1 / 60);
  assert.equal(t.y, 0);
  assert.ok(t.p.y < -54);
  assert.deepEqual(doc, before);
  restart(t);
  samePoint(t.p, s.start);
  near(t.metres, 0);
});

test('training opponents respect walls and attack only with combat enabled', () => {
  const pack = Object.assign(marker('enemy', 0, -3), { count: 1 });
  const doc = plan(room(0, 0), marker('start', 0, 0), pack);
  const t = trial(doc, survey(doc));
  const wait = (n, input = {}) => {
    for (let i = 0; i < n; i++) advance(t, input, 1 / 60);
  };
  wait(100);
  assert.equal(t.hp, health);
  t.combat = true;
  wait(100);
  assert.ok(t.hp < health);
  wait(125, { attack: true });
  assert.equal(t.foes[0].hp, 0);
  restart(t);
  assert.equal(t.foes[0].hp, t.foes[0].stats.hp);
  doc.items.push(line('wall', point(-20, -1.5), point(20, -1.5)));
  const blocked = trial(doc, survey(doc));
  blocked.combat = true;
  for (let i = 0; i < 180; i++) advance(blocked, { attack: true }, 1 / 60);
  assert.equal(blocked.hp, health);
  assert.equal(blocked.foes[0].hp, blocked.foes[0].stats.hp);
});
