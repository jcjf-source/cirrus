import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { COURTS, BEYOND, PROTOTYPES, PORTRAITS } from '../js/roster.js';
import { BOSSES } from '../js/bosses.js';
import { REALMS, OMENS, PALETTES, SETS, FOES, HORDE } from '../js/data.js';
import { REGIONS, NODES, TRIALS, DESCENT, gate, nextNode, voyage, startTier, record } from '../js/atlas.js';
import { decode, newAccount } from '../js/saves.js';
import { practiceCrew, practiceKit } from '../js/practice.js';

function progress(practice = false) {
  const account = newAccount({ practice }), c = account.chart, s = account.heroes[0];
  function win(id, tier = 0, relight = false) {
    const v = voyage(c, s, NODES[id], tier, relight, 199);
    assert.ok(v, id + ' should be reachable');
    Object.assign(s, v, { first: false });
    const outcome = record(c, s, { seconds: 400, bound: false });
    assert.deepEqual(decode(JSON.stringify(account)), account);
    return outcome;
  }
  return { account, c, s, win };
}

test('each of 144 campaign sites and six Beyond trials has a valid route, sky, foes and rewards', () => {
  const nodes = Object.values(REGIONS).flat();
  assert.equal(nodes.length, 144);
  assert.equal(TRIALS.length, 6);
  assert.equal(Object.keys(NODES).length, 144 + 6 + 1);
  const roster = [...nodes, ...TRIALS].flatMap((n) => n.boss || []);
  assert.equal(new Set(roster).size, 66);
  assert.deepEqual(roster.sort(), Object.keys(BOSSES).sort());
  assert.deepEqual(roster, [...Object.values(COURTS).flat(), ...BEYOND].sort());
  assert.equal(Object.keys(PROTOTYPES).length, 60);
  for (const [id, p] of Object.entries(PROTOTYPES)) assert.ok(FOES[p.body], id);
  for (const realm of REALMS) {
    assert.equal(REGIONS[realm.id].length, 12);
    for (const pack of realm.packs) {
      for (const kind of Object.keys(pack)) assert.ok(FOES[kind] || HORDE[kind], kind);
    }
  }
  for (const node of Object.values(NODES)) {
    assert.ok(PALETTES[node.pal], node.id);
    assert.ok(SETS.some((set) => set.id === node.set), node.id);
    for (const id of node.prev || []) assert.ok(NODES[id], id);
    for (const id of node.omens) assert.ok(OMENS.some((o) => o.id === id), id);
  }
});

test('the prologue steals Second Verse and both paths can independently reach the next realm', () => {
  for (const branch of [['west', 'watch', 'a'], ['east', 'tide', 'b']]) {
    const { c, s, win } = progress();
    assert.equal(nextNode(c, 'shelf').id, 'shelf.arrival');
    assert.equal(voyage(c, s, NODES['shelf.a'], 0, false), null);
    assert.equal(record(c, s).learned, 'verse');
    assert.equal(record(c, s).learned, null);
    for (const key of branch) {
      assert.ok(gate(c, NODES['shelf.gate']));
      win('shelf.' + key);
    }
    assert.ok(gate(c, NODES['shelf.hunt']));
    assert.equal(nextNode(c, 'shelf').key, 'gate');
    win('shelf.gate');
    assert.ok(gate(c, NODES['orchards.arrival']));
    win('shelf.ruler');
    assert.equal(nextNode(c, 'shelf').id, 'orchards.arrival');
    assert.ok(gate(c, NODES['shelf.secret']));
    win('shelf.clue');
    win('shelf.secret');
    assert.deepEqual(c.eclipses, ['verse']);
  }
});

test('every practice link selects its own boss and every portrait resolves locally', () => {
  for (const id of [...PORTRAITS, 'other']) {
    assert.ok(existsSync(new URL('../art/ui/boss-' + id + '.webp', import.meta.url)), id);
  }
  for (const id of Object.keys(BOSSES)) {
    const { account, preview } = practiceCrew(id), s = account.heroes[0];
    assert.equal(preview.boss, id);
    assert.equal(s.node, preview.id);
    assert.equal(s.length, 0);
    assert.equal(s.boss, id);
    assert.deepEqual(decode(JSON.stringify(account)), account);
  }
  const { account, preview } = practiceCrew('');
  assert.equal(preview, undefined);
  const hero = account.heroes[0];
  for (const set of SETS) {
    practiceKit(hero, set.id);
    assert.equal(Object.values(hero.gear).filter((it) => it.set === set.id).length, set.pieces.length);
    const gear = structuredClone(hero.gear);
    practiceKit(hero, '');
    assert.deepEqual(hero.gear, gear);
  }
});

test('Practice can still traverse the full prototype, including every endgame unlock', () => {
  const { c, s, win } = progress(true);
  assert.ok(gate(c, DESCENT));
  assert.ok(TRIALS.every((n) => gate(c, n)));
  for (const [i, realm] of REALMS.entries()) {
    const [mission, duel, ruler] = { shelf: [3, 4, 5], orchards: [4, 5, 6] }[realm.id] ?? [1, 2, 2];
    for (const node of REGIONS[realm.id]) {
      const length = { a: duel, b: duel, ruler, hunt: 0, secret: 0 }[node.key] ?? mission;
      assert.equal(voyage(c, s, node, 0, false).length, length, node.id);
      win(node.id);
      const v = voyage(c, s, node, 0, true);
      assert.equal(v.length, node.boss ? 0 : mission, node.id);
      assert.equal(v.omens.length, node.omens.length + 1);
      assert.equal(new Set(v.omens).size, v.omens.length);
      assert.ok(v.omens.every(Boolean));
    }
    assert.equal(c.hunts.length, i + 1);
    assert.equal(c.carried.length, i + 1);
    assert.equal(!!gate(c, DESCENT), i < 2);
    assert.equal(!!gate(c, TRIALS[0]), i < 2);
    assert.equal(!!gate(c, TRIALS[1]), i < 2);
    assert.equal(!!gate(c, TRIALS[3]), i < 11);
    assert.equal(!!gate(c, TRIALS[4]), i < 11);
  }
  assert.equal(c.fragments.length, 3);
  assert.equal(c.eclipses.length, 3);
  assert.ok(gate(c, TRIALS[2]));
  c.bound = true;
  for (const n of TRIALS.slice(0, -1)) {
    assert.ok(gate(c, TRIALS.at(-1)));
    win(n.id);
  }
  win(TRIALS.at(-1).id);
  win(DESCENT.id);
  assert.equal(Object.keys(c.records).length, Object.keys(NODES).length);
});

test('a win names the tier it unlocks once, rematches start higher and new ground keeps the chosen tier', () => {
  const { c, s, win } = progress();
  const boss = NODES['shelf.a'], fresh = NODES['shelf.ruler'];
  assert.equal(startTier(c, s, boss), 0);
  for (let i = 0; gate(c, boss) && i < 9; i++) win(nextNode(c, 'shelf').id);
  const before = s.best;
  assert.equal(win(boss.id, before).opened, before + 2);
  assert.equal(win(boss.id, before).opened, 0, 'only the first time');
  s.difficulty = 0;
  assert.equal(startTier(c, s, boss), before + 1);
  assert.equal(startTier(c, s, fresh), 0, 'unbeaten boss');
  assert.equal(startTier(c, s, DESCENT), 0);
  // The chart is shared, but a hero can only sail at a tier they have unlocked.
  c.records[boss.id] = 9;
  assert.equal(startTier(c, s, boss), s.best);
  // Someone farming well below their best is not pushed back up each time.
  Object.assign(s, { best: 9, node: boss.id, tier: 2, difficulty: 2 });
  assert.equal(startTier(c, s, boss), 2);
  s.node = fresh.id;
  assert.equal(startTier(c, s, boss), 9);
  // A higher choice is never lowered.
  Object.assign(c.records, { [boss.id]: 1 });
  s.difficulty = 5;
  assert.equal(startTier(c, s, boss), 5);
});

test('the camera hangs over the Orchards as it does over the Shelf', () => {
  const [shelf, orchards] = ['shelf', 'orchards'].map(id => PALETTES[NODES[id + '.arrival'].pal].view);
  for (const k of ['pitch', 'dist', 'fov']) assert.equal(orchards[k], shelf[k], k);
});

test('relighting, return trips, best clears and Descent depth are independent', () => {
  const { c, s, win } = progress(true);
  win('shelf.arrival', 99, true);
  assert.equal(s.tier, 0);
  assert.equal(s.best, 1);
  assert.deepEqual(c.carried, []);
  win('shelf.arrival', 1);
  win('shelf.arrival', -10);
  assert.equal(c.records['shelf.arrival'], 2);
  assert.equal(s.best, 2);
  c.records['lamps.ruler'] = 7;
  s.depth = 9;
  win(DESCENT.id, 100, true);
  assert.equal(s.tier, 9);
  assert.equal(s.best, 2);
  assert.equal(s.sun, null);
  assert.deepEqual(c.carried, ['shelf']);
  win('shelf.arrival', 0);
  assert.equal(c.records['lamps.ruler'], 7);
  assert.equal(s.depth, 9);
  assert.equal(c.records[DESCENT.id], 10);
});

test('the Descent records times per hero, unlocks only on time and allows lower-depth replays', () => {
  const { c, s, win } = progress(true);
  win('shelf.arrival');
  win('shelf.west', 1);
  c.records['lamps.ruler'] = 1;
  const run = (depth, seconds, bound) => {
    Object.assign(s, voyage(c, s, DESCENT, depth - 1, false));
    return record(c, s, { seconds, bound });
  };
  assert.equal(run(1, 360.05, false).fast, false);
  assert.equal(s.depth, 0);
  assert.equal(s.times[1], 361);
  assert.deepEqual(c.eclipses, ['verse']);
  assert.equal(run(1, 360, true).fast, true);
  assert.ok(c.bound);
  assert.equal(s.depth, 1);
  run(2, 252.2, false);
  run(1, 280, false);
  run(1, 400, false);
  assert.equal(s.tier, 0);
  assert.equal(s.difficulty, 1);
  assert.equal(s.depth, 2);
  assert.deepEqual(s.times, { 1: 280, 2: 253 });
});
