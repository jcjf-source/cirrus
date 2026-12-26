import test from 'node:test';
import assert from 'node:assert/strict';
import { FOES, SETS, makeItem, missingSetPieces } from '../js/data.js';
import { NODES, DESCENT, setChance } from '../js/atlas.js';
import { practiceCrew, drillVoyage } from '../js/practice.js';
import { decode, fresh } from '../js/saves.js';
import { SHELF_FOES, DRILLS, shelfApproach, fountainWave, guarding, interceptingWisp, releaseFlock, partitionPlan, inLane } from '../js/shelf.js';
import { gather, wheel } from '../js/flock.js';

test('the two Shelf routes teach their own boss and leave other realms untouched', () => {
  const approach = (key) => shelfApproach(NODES['shelf.' + key]);
  assert.equal(approach('arrival').usher, 1);
  for (const key of ['watch', 'a']) assert.equal(approach(key).keeper, 1);
  for (const key of ['east', 'tide', 'b']) {
    assert.equal(approach(key).runner, 1);
    assert.ok(approach(key).wisp >= 2);
  }
  for (const key of ['gate', 'ruler']) assert.equal(approach(key).mason, 1);
  for (const n of Object.values(NODES)) {
    if (n.realm !== 'shelf' || n.key === 'beyond') assert.equal(shelfApproach(n), undefined);
  }
  assert.equal(fountainWave(1, false).keeper, 1);
  assert.equal(fountainWave(2, false).mason, undefined);
  assert.deepEqual(fountainWave(2, true), DRILLS.fountain);
});

test('each Shelf drill is a direct, temporary, non-boss encounter with valid actors', () => {
  for (const [id, pack] of Object.entries(DRILLS)) {
    const { drill, account, safe, preview } = practiceCrew(id);
    const [hero] = decode(JSON.stringify(account)).heroes;
    assert.equal(drill, id);
    assert.equal(Object.hasOwn(account.heroes[0], 'drill'), false);
    assert.ok(safe);
    assert.equal(preview.id, 'shelf.arrival');
    assert.equal(hero.length, 0);
    assert.equal(hero.boss, null);
    assert.deepEqual(hero.omens, []);
    for (const kind of Object.keys(pack)) assert.ok(FOES[kind]?.hp > 0);
  }
  for (const [kind, d] of Object.entries(SHELF_FOES)) {
    assert.equal(DRILLS[kind][kind], 1);
    assert.ok(FOES[d.body]);
  }
  const { account: { chart, heroes: [hero] } } = practiceCrew('');
  assert.equal(drillVoyage(chart, hero, 5, 'keeper').tier, 5);
  assert.equal(drillVoyage(chart, hero, 100, 'mason').tier, hero.best);
  assert.equal(drillVoyage(chart, hero, 1, 'constructor'), null);
  assert.equal(practiceCrew('constructor').drill, null);
  assert.equal(practiceCrew('pascal').preview.boss, 'pascal');
});

test('only nearby active Wisps can take a sword blow for their crowned Runner', () => {
  const g = { time: 3, cancel(f) { f.st = 'chase'; } };
  const e = { kind: 'runner', x: 0, z: 0 };
  const a = { x: 2, z: 0, st: 'wind', d: FOES.wisp }, b = { ...a, x: 1 };
  gather(g, e, [a, b]);
  assert.equal(a.st, 'chase');
  assert.equal(interceptingWisp(e, { sw: 1 }), undefined);
  e.crowned = true;
  assert.equal(interceptingWisp(e, { sw: 1 }), a);
  for (const flag of ['stun', 'fear', 'dead', 'enter', 'born']) {
    a[flag] = 1;
    assert.equal(interceptingWisp(e, { sw: 1 }), b);
    a[flag] = 0;
  }
  for (const hit of [{ src: 'whirl' }, { dot: 1 }, { sw: 1, proc: 1 }, { src: 'fissure' }]) {
    assert.equal(interceptingWisp(e, hit), undefined);
  }
  e.z = 5;
  assert.equal(interceptingWisp(e, { sw: 1 }), undefined);
  let speed;
  assert.ok(wheel(g, a, 0, (_, v) => { speed = v; }));
  assert.ok(speed > 0 && speed <= FOES.wisp.spd * 1.5);
  releaseFlock(e);
  assert.ok(!a.leader && !b.leader && !e.crowned);
});

test('Doves lose protection when scattered and can reform around the moving ninth', () => {
  const leader = { kind: 'boss', x: 0, z: 0 };
  const bird = { x: 4.2, z: 0, leader };
  assert.ok(guarding(bird, leader));
  leader.x = -3;
  assert.ok(!guarding(bird, leader));
  bird.x = 1.2;
  assert.ok(guarding(bird, leader));
  leader.dead = true;
  assert.ok(!guarding(bird, leader));
});

test('Mason leaves a passage and marks the actual water lane, including on diagonals', () => {
  const e = { x: 2, z: -2 }, island = { ...e, r: 14 };
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, dx = Math.sin(a), dz = Math.cos(a);
    const p = { x: e.x + 6 * dx, z: e.z + 6 * dz };
    const { panels, jet } = partitionPlan(e, p, island, []);
    assert.equal(panels.length, 2);
    assert.ok(inLane(jet, p.x, p.z));
    assert.ok(!inLane(jet, p.x - dx, p.z - dz));
    assert.ok(!inLane(jet, p.x + 5 * dz, p.z - 5 * dx));
    for (const { stones } of panels) for (const s of stones) {
      const distance = Math.hypot(s.x - (p.x - dx * 1.5), s.z - (p.z - dz * 1.5));
      assert.ok(distance > s.r + 1.1);
      assert.ok(!inLane(jet, s.x, s.z));
    }
  }
});

test('no partition can close a narrow bridge or overlap another obstruction', () => {
  const e = { x: 0, z: 0 }, p = { x: 0, z: 6 }, island = { ...e, r: 14 };
  assert.equal(partitionPlan(e, p, null, []), undefined);
  assert.equal(partitionPlan(e, p, { ...e, r: 6 }, []), undefined);
  assert.equal(partitionPlan(e, e, island, []), undefined);
  for (const x of [0, -3, 3]) {
    assert.equal(partitionPlan(e, p, island, [{ x, z: 4.5, r: 0.6 }]), undefined);
  }
});

test('targeted sets prefer missing slots across gear, bag and hold, separately for each hero', () => {
  const hero = fresh(), set = SETS.find((s) => s.id === 'condemned');
  const [sword, helm, chest, boots] = set.pieces.map((p) => makeItem(1, 2, null, null, p));
  hero.gear.sword = sword;
  hero.bag.push(helm, helm, makeItem(1, 2, null, null, SETS.find((s) => s.id === 'storm').pieces[1]));
  hero.parcel.push(chest);
  assert.deepEqual(missingSetPieces(hero, set).map((p) => p.slot), ['boots']);
  hero.bag.push(boots);
  assert.deepEqual(missingSetPieces(hero, set), []);
  assert.deepEqual(missingSetPieces(fresh(), set), set.pieces);
});

test('first branch duel wins guarantee a piece even when Relit, with better odds for Relit rematches', () => {
  for (const [id, set] of [
    ['shelf.a', 'condemned'], ['shelf.b', 'storm'], ['orchards.a', 'storm'], ['orchards.b', 'butcher'],
  ]) {
    const node = NODES[id];
    assert.equal(node.set, set);
    assert.equal(setChance(node, false, false), 1);
    assert.equal(setChance(node, false, true), 1);
    assert.equal(setChance(node, true, false), 0.4);
    assert.equal(setChance(node, true, true), 0.6);
  }
});

test('other voyages roll a featured piece only when Relit, and Descent has no set bonus', () => {
  for (const cleared of [false, true]) {
    for (const id of ['shelf.arrival', 'shelf.gate', 'shelf.hunt', 'orchards.secret', 'orchards.ruler']) {
      assert.equal(setChance(NODES[id], cleared, false), 0);
      assert.equal(setChance(NODES[id], cleared, true), 0.6);
    }
    assert.equal(setChance(DESCENT, cleared, false), 0);
    assert.equal(setChance(DESCENT, cleared, true), 0);
  }
});
