import test from 'node:test';
import assert from 'node:assert/strict';
import { altarPaused, openingRetryHint, routeStatus } from '../js/mission_status.js';
import { NODES, objectiveText } from '../js/atlas.js';
import { newAccount } from '../js/saves.js';

function opening() {
  const { heroes, chart } = newAccount();
  return { s: heroes[0], conquest: chart, report: { prologue: true, court: {} },
    in: { touch: false }, better: item => item.upgrade };
}

test('first court retry offers one usable step, with current shortcuts or touch controls', () => {
  const g = opening(), shortcut = id => ({ stars: 'V', gear: 'U', arts: 'K' })[id];
  Object.assign(g.s, { lvl: 4, bag: [{ upgrade: true }] });
  assert.equal(openingRetryHint(g, shortcut), 'After rising, press V to spend 1 star.');
  g.in.touch = true;
  g.s.pts = 4;
  assert.match(openingRetryHint(g), /tap your level to spend 4 stars/);
  g.s.pts = 0;
  assert.match(openingRetryHint(g), /open Gear/);
  g.in.touch = false;
  assert.match(openingRetryHint(g, shortcut), /press U/);
  g.s.bag[0].upgrade = false;
  assert.match(openingRetryHint(g, shortcut), /press K/);
  g.s.mods = { slam: 'stones' };
  assert.equal(openingRetryHint(g, shortcut), '');
});

test('established crews, later voyages and users with save problems skip opening advice', () => {
  for (const patch of [
    { dev: true }, { readOnly: true }, { saveIssue: 'conflict' }, { saveIssue: 'storage' },
    { report: null }, { report: { prologue: true } }, { report: { court: {} } },
    { conquest: { records: { 'shelf.arrival': 1 } } },
  ]) assert.equal(openingRetryHint(Object.assign(opening(), patch)), '');
  for (const patch of [
    { first: false }, { finished: true }, { clears: 1 }, { node: 'shelf.ruler' }, { boss: 'censor' },
    { lvl: 2, pts: 0 },
  ]) {
    const g = opening();
    Object.assign(g.s, patch);
    assert.equal(openingRetryHint(g), '');
  }
});

function trip(id, length) {
  const node = NODES[id];
  return { node, s: { first: false }, here: 0, bossAt: length + 1, cleared: {}, world: {}, fighting: () => false };
}

test('approaches distinguish the optional relics from each court’s required pair', () => {
  for (const [realm, count, what] of [['shelf', 3, 'urns'], ['orchards', 4, 'boughs']]) {
    const g = trip(realm + '.arrival', count);
    assert.match(routeStatus(g), /gold tip/);
    g.here = 1;
    const relics = g.world.relics = [0, 1, 2].map(() => ({ fx: { dead: false } }));
    assert.doesNotMatch(routeStatus(g), /urns|boughs/);
    relics[0].fx.dead = true;
    assert.equal(routeStatus(g), `Island 1/${count} · Optional ${what} 1/3`);
    for (const q of relics) q.fx.dead = true;
    g.fighting = () => true;
    assert.equal(routeStatus(g), `Island 1/${count}`);
    g.here = -1;
    g.stood = 2;
    assert.equal(routeStatus(g), `Island 2/${count}`);
    g.here = g.bossAt;
    assert.equal(routeStatus(g), '');
    assert.match(objectiveText(g.node), /both/);
    g.objective = { key: 'arrival', caption: 'Collect the pear' };
    assert.equal(routeStatus(g), '');
  }
});

test('the vault is a detour, the prologue waits for the first fight, and rematches have no approach', () => {
  const g = trip('shelf.arrival', 3);
  g.s.first = true;
  assert.equal(routeStatus(g), '');
  g.cleared[0] = 1;
  assert.match(routeStatus(g), /gold tip/);
  g.chest = { v: 5 };
  g.here = 5;
  g.foes = [{plat: 5}];
  assert.match(routeStatus(g), /guards/);
  g.foes[0].dead = true;
  assert.match(routeStatus(g), /chest/);
  g.stood = 5;
  g.here = -1;
  assert.match(routeStatus(g), /rejoin/);
  g.here = 5;
  g.chest.open = true;
  assert.match(routeStatus(g), /bridge/);
  assert.equal(routeStatus(trip('orchards.a', 0)), '');
  for (const realm of ['lamps', 'stair']) {
    assert.match(routeStatus(trip(realm + '.west', 1)), /gold tip/);
    assert.equal(routeStatus(trip(realm + '.west', 0)), '');
  }
  assert.equal(routeStatus(trip('sea.west', 1)), '');
});

test('optional encounters only invite the player while still on the island and able to earn the reward', () => {
  const g = trip('shelf.arrival', 3);
  g.s.first = true;
  g.here = 2;
  g.parade = { i: 2, on: true, lost: 0 };
  assert.match(routeStatus(g), /Optional.*procession/);
  g.parade.lost++;
  assert.doesNotMatch(routeStatus(g), /procession/);
  g.parade.lost = 0;
  g.parade.done = true;
  assert.doesNotMatch(routeStatus(g), /procession/);
  g.here = 3;
  g.shrine = { i: 3, on: false, x: 100, z: 60 };
  g.p = { x: 93, z: 60 };
  assert.match(routeStatus(g), /gold tip/);
  g.p.x++;
  assert.match(routeStatus(g), /Optional.*altar/);
  g.fighting = () => true;
  assert.doesNotMatch(routeStatus(g), /altar/);
  g.fighting = () => false;
  g.shrine.done = 'lost';
  assert.match(routeStatus(g), /gold tip/);
});

test('mandatory altar clocks pause beyond the court edge, optional altars stay independent', () => {
  for (const realm of ['shelf', 'orchards']) {
    const g = trip(realm + '.watch', 3);
    g.p = { x: 4, z: 22 };
    g.shrine = { on: true };
    assert.equal(altarPaused(g), false);
    const B = { x: 1, z: 18, r: 4 };
    g.objective = { key: 'watch', local: true, B };
    assert.equal(altarPaused(g), false); // exactly one step past the rim
    g.p.z += 0.01;
    assert.equal(altarPaused(g), true);
    assert.match(routeStatus(g), /Return to the altar.*paused/);
    g.objective.key = 'gate';
    assert.equal(altarPaused(g), false);
    g.objective = { key: 'watch', B };
    assert.equal(altarPaused(g), false);
    g.objective.local = true;
    g.shrine = { on: false, done: 'lost' };
    assert.equal(altarPaused(g), false);
    assert.match(routeStatus(g), /Return to the altar to try again/);
  }
});

test('the empty Tide counter gives way to the remaining guards, including an active champion', () => {
  for (const id of ['shelf.arrival', 'shelf.tide', 'orchards.tide']) {
    const g = trip(id, 3);
    if (id.endsWith('.tide')) g.objective = { key: 'tide', caption: 'Lure the swarm' };
    else g.s.first = true;
    g.tide = { left: 1, store: 0 };
    g.foes = [{ pack: 'tide' }, { pack: 'tide', elite: { id: 'blaze' } }, { pack: 'patrol' },
      { pack: 'tide', dead: true }, { pack: 'tide', horde: true, dead: true }];
    assert.equal(routeStatus(g), '');
    g.tide.left = 0;
    assert.equal(routeStatus(g), 'Defeat the guards · 2 left');
    for (const patch of [{ cine: {} }, { bossDead: true }, { run: {} }, { tide: { left: 0, store: 1 } }])
      assert.equal(routeStatus({ ...g, ...patch }), '');
    g.foes[0].dead = true;
    assert.equal(routeStatus(g), 'Defeat the champion');
    g.foes[1].elite = null;
    assert.equal(routeStatus(g), 'Defeat the last guard');
    g.foes[1].dead = true;
    assert.equal(routeStatus(g), '');
  }
});

test('an inactive altar explains how to start and a failed procession explains how to retry', () => {
  const g = trip('shelf.watch', 3);
  g.objective = { key: 'watch' };
  g.shrine = { on: false };
  assert.match(routeStatus(g), /Stand beside/);
  g.fighting = () => true;
  assert.match(routeStatus(g), /attackers/);
  g.shrine.on = true;
  assert.equal(routeStatus(g), '');
  g.objective = { key: 'east' };
  g.parade = { lost: 1 };
  assert.match(routeStatus(g), /try again/);
  g.parade.done = true;
  assert.equal(routeStatus(g), '');
  g.objective = null;
  g.here = 2;
  Object.assign(g.shrine, { i: 2, hp: 75, max: 150, left: 4.3 });
  assert.equal(routeStatus(g), 'Guard the altar · 5s · 50%');
  g.tide = {};
  assert.equal(routeStatus(g), '');
});
