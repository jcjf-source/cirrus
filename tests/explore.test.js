import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGIONS, NODES } from '../js/atlas.js';
import { newAccount } from '../js/saves.js';
import { practiceCrew } from '../js/practice.js';
import { walksInOrder, walkRealm, walkSite, walkVoyage, walkUrl, walkStop, stopName } from '../js/explore.js';
import { layout } from '../js/realm_layout.js';
import { PALETTES } from '../js/data.js';
import { venue } from '../js/arena_plans.js';
import { lookout, sightDistance, turnInput } from '../js/lookout.js';
import { PerspectiveCamera, Vector3 } from '../js/three.js';

const islands = v => layout(v.seed, v.first, PALETTES[v.pal].turn, v.length, venue(v), NODES[v.node], v.walk);

test('the picker has all twelve regions in chart order and every one has a real cover', () => {
  assert.deepEqual(walksInOrder.map(r => r.id), [
    'shelf', 'orchards', 'lamps', 'stair', 'sea', 'hours', 'ivory', 'foundry', 'archive', 'winter', 'garden', 'unsetting',
  ]);
  for (const { id } of walksInOrder) {
    const image = readFileSync(new URL('../art/ui/walk-' + id + '.jpg', import.meta.url));
    assert.equal(image.readUInt16BE(0), 0xffd8, id);
    assert.equal(walkSite(id), NODES[id + '.ruler']);
    assert.equal(walkSite(id, 'unknown'), walkSite(id));
    assert.equal(walkRealm(id).name, walksInOrder.find(r => r.id === id).name);
  }
});

test('each court uses its own realm on a repeatable walk without updating the crew or a chart', () => {
  const { account } = practiceCrew('aurelienne');
  const before = JSON.stringify(account);
  for (const { id } of walksInOrder) {
    const courts = REGIONS[id].filter(node => node.boss);
    assert.equal(courts.length, 5);
    const first = islands(walkVoyage(account, walkSite(id)));
    const names = first.P.map((p, i) => stopName(id, p, i));
    assert.ok(names.every(n => n?.trim()), id);
    assert.equal(new Set(names).size, first.P.length);
    for (const node of courts) {
      const site = walkSite(id, node.boss);
      assert.equal(site, node);
      const trip = walkVoyage(account, site);
      assert.equal(trip.first, false);
      assert.equal(trip.walk, true);
      assert.equal(trip.tier, 0);
      assert.deepEqual(trip.omens, []);
      assert.equal(trip.node, node.id);
      assert.equal(trip.pal, node.pal);
      const lay = islands(trip);
      assert.equal(lay.walking, true);
      assert.equal(lay.court, site.boss);
      assert.equal(lay.realm, id);
      assert.deepEqual(lay.P, first.P, node.id);
      assert.deepEqual(lay.B, first.B, node.id);
    }
  }
  assert.equal(JSON.stringify(account), before);
});

test('invalid or mismatched links cannot start a foreign court or bypass a campaign gate', () => {
  const crew = newAccount(), before = JSON.stringify(crew);
  assert.equal(walkVoyage(crew, walkSite('unsetting')), null);
  assert.equal(walkSite('lamps', 'vesper'), NODES['lamps.ruler']);
  for (const id of [undefined, null, '', 'constructor', '__proto__', '../sea', 'Sea']) {
    assert.equal(walkSite(id), null);
    assert.equal(walkVoyage(crew, { realm: id }), null);
    assert.equal(walkUrl(id), './');
  }
  assert.equal(JSON.stringify(crew), before);
});

test('the map can reopen every stop, alternative court and wide view from a subdirectory', () => {
  const { account } = practiceCrew('vesper');
  for (const { id } of walksInOrder) {
    const { P } = islands(walkVoyage(account, walkSite(id)));
    const boss = P.findIndex(q => q.boss);
    for (const at of [null, '', 'abc', '-1', '2e0', '0', '01', '1.5', String(P.length + 1)]) {
      assert.equal(walkStop(at, P), -1);
    }
    for (const n of REGIONS[id].filter(n => n.boss)) {
      const link = walkUrl(id, n.boss, 'arena', true, true);
      const url = new URL(link, 'https://example.test/cirrus/?explore=stair');
      assert.equal(url.pathname, '/cirrus/');
      const q = url.searchParams;
      assert.equal(walkSite(q.get('explore'), q.get('court')), n);
      assert.equal(q.has('wide'), true);
      assert.equal(q.has('look'), true);
      assert.equal(q.has('court'), n.key !== 'ruler');
      assert.equal(walkStop(q.get('at'), P), boss);
    }
    P.forEach((p, i) => {
      const q = new URLSearchParams(walkUrl(id, null, i + 1));
      assert.equal(walkStop(q.get('at'), P), i);
      assert.equal(q.has('wide'), false);
      assert.equal(q.has('look'), false);
    });
  }
});

test('look-around preserves stick speed and screen direction when turning, even with keys held', () => {
  const p = { mx: 0, my: -1 };
  turnInput(p, -Math.PI / 2);
  assert.ok(p.mx > .9999 && Math.abs(p.my) < 1e-9);
  const input = { mx: .3, my: .4 };
  for (let i = 0; i < 72; i++) {
    turnInput(input, Math.PI / 36);
    assert.ok(Math.abs(Math.hypot(input.mx, input.my) - .5) < 1e-8);
  }
  assert.ok(Math.abs(input.mx - .3) < 1e-8 && Math.abs(input.my - .4) < 1e-8);
});

test('a raised painted hall opens the scenery at the walker’s height and resets it on exit', () => {
  const cam = new PerspectiveCamera(55, 1.6, .1, 100);
  const hole = { value: new Vector3() };
  const shot = { eye: { x: 0, y: 6, z: 14 }, yaw: 0, fov: 50, shift: .2 };
  const view = { room: 0, shot, pitch: .3, radius: 17 };
  const g = {
    cam, in: { mx: 0, my: 0 }, p: { x: 1, z: 0 }, rise: 3,
    r: { domElement: { addEventListener() {}, classList: { remove() {}, toggle() {} } } },
    world: { lay: { view, P: [{ x: 0, y: 3, z: 0 }] }, platformAt: () => 0 },
  };
  const camera = lookout(g, { i: {} }, { setAttribute() {} }, () => {}, () => {}, hole);
  camera.start();
  camera.frame(cam);
  assert.deepEqual(cam.position.toArray(), [1, 6, 14]);
  assert.equal(cam.view.enabled, true);
  assert.equal(hole.value.z, 3);
  camera.reset();
  assert.equal(cam.view.enabled, false);
  assert.deepEqual(hole.value.toArray(), [1, .88, 0]);
});

test('the camera lets go of a painted view when a crossing puts up a world with fewer rooms', () => {
  const cam = new PerspectiveCamera(55, 1.6, .1, 100);
  const shot = { eye: { x: 0, y: 6, z: 14 }, yaw: 0, fov: 50, shift: .2 };
  const room = { x: 0, y: 0, z: 0 };
  const g = {
    cam, in: { mx: 0, my: 0 }, p: { x: 0, z: 0 }, rise: 0, practice: {},
    r: { domElement: { addEventListener() {}, classList: { remove() {}, toggle() {} } } },
    world: { lay: { view: { room: 3, shot, pitch: .3, radius: 17 }, P: [room, room, room, room] }, platformAt: () => 3 },
  };
  const camera = lookout(g, { i: {} }, { setAttribute() {} }, () => {}, () => {}, { value: new Vector3() });
  camera.start();
  camera.frame(cam);
  assert.equal(camera.painted, true);
  g.world = { lay: { P: [room] }, platformAt: () => 0 };
  camera.frame(cam);
  assert.equal(camera.painted, false);
  assert.equal(cam.view?.enabled ?? false, false);
  assert.ok(cam.position.toArray().every(Number.isFinite));
});

test('the low camera clears tall scenery behind the walker and returns to the requested distance in open space', () => {
  const p = { x: 5, z: -33 }, tower = { x: 5, z: -21, r: 2.5, h: 14 };
  const view = (s, angle = 0, pitch = .29, distance = 17) => sightDistance(p, s, distance, angle, pitch);
  const behind = view([tower]);
  assert.ok(behind > 8 && behind < 9.5);
  assert.equal(view(), 17);
  assert.equal(view([tower], Math.PI), 17);
  assert.equal(view([tower], Math.PI / 2), 17);
  assert.equal(view([tower], 0, 1.38), 17);
  assert.equal(view([tower], 0, .29, 6), 6);
  assert.equal(view([{ ...tower, h: 1.7 }]), 17);
  const grazing = view([{ ...tower, x: 8.9 }]);
  assert.ok(grazing > behind && grazing < 17);
  const nearer = { ...tower, z: -30 };
  assert.equal(view([tower, nearer]), view([nearer, tower]));
  assert.ok(view([nearer]) >= 5 && view([nearer]) < behind);
  assert.ok(view([nearer], 0, 1.10) > view([nearer], 0, 1));
  assert.ok(Math.abs(view([nearer], 0, 1.2199) - 17) < .001);
});
