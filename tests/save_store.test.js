import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAVE, LEGACY, decode, newAccount, fresh, mergeAccount } from '../js/saves.js';
import { CrewStore, BACKUP, readBackup } from '../js/save_store.js';
import { makeSignature } from '../js/items.js';
import { rememberBuild } from '../js/loadouts.js';

const fixture = readFileSync(new URL('./playtest-v2.json', import.meta.url), 'utf8');

function memory(existing = fixture) {
  const values = new Map(existing === null ? [] : [[SAVE, existing]]);
  const writes = [];
  return {
    values, writes,
    getItem(key) {
      if (this.denied) throw new Error('blocked');
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      if (this.full === key || this.denied) throw new Error('full');
      writes.push(key);
      values.set(key, value);
    },
  };
}

test('the original playtest bytes get one recovery slot and normal autosaves leave it in place', () => {
  const memoryStore = memory(), tab = new CrewStore(memoryStore), crew = tab.open();
  assert.deepEqual(memoryStore.writes, []);
  const h = crew.heroes[0];
  h.gear.boots = makeSignature(9, 'pascal');
  h.gear.boots.locked = true;
  h.misses = { doves: 4 };
  assert.ok(rememberBuild(h, 0, 'The Stair'));
  assert.equal(tab.save(crew), '');
  const back = tab.backup();
  assert.equal(back.reason, 'original');
  assert.equal(back.raw, fixture);
  assert.deepEqual(back.account, decode(fixture));
  assert.deepEqual(new CrewStore(memoryStore).open(), crew);
  assert.equal(tab.save(crew), '');
  assert.deepEqual(memoryStore.writes, [SAVE, BACKUP]);
  h.shards += 111;
  assert.equal(tab.save(crew), '');
  assert.deepEqual(memoryStore.writes, [SAVE, BACKUP, SAVE]);
  assert.deepEqual(tab.backup(), back);
  assert.equal(tab.keep(crew), '');
  h.shards++;
  assert.equal(tab.save(crew), '');
  assert.equal(tab.backup().reason, 'manual');
  assert.equal(tab.backup().account.heroes[0].shards, h.shards - 1);
});

test('a new crew never clobbers a second tab on pagehide, even before the change event', () => {
  const storage = memory(null);
  const first = new CrewStore(storage), last = new CrewStore(storage);
  const old = first.open(), active = last.open();
  active.heroes[0].lvl = 7;
  assert.equal(last.save(active), '');
  const expected = storage.getItem(SAVE);
  assert.equal(first.save(old), 'conflict');
  assert.equal(first.keep(old), 'conflict');
  assert.equal(first.save(old, old), 'conflict');
  assert.equal(storage.getItem(SAVE), expected);
  assert.equal(storage.getItem(BACKUP), null);
  storage.values.delete(SAVE);
  assert.equal(last.save(active), 'conflict');
  assert.equal(first.save(old), 'conflict');
  assert.equal(storage.getItem(SAVE), null);
});

test('a crew opened from the v1 fallback yields to either legacy changes or a new v2 crew', () => {
  const storage = memory(null);
  const legacy = { ...fresh(), v: 1, realm: 0 };
  storage.values.set(LEGACY, JSON.stringify(legacy));
  const first = new CrewStore(storage), second = new CrewStore(storage);
  const a = first.open(), b = second.open();
  storage.values.set(LEGACY, JSON.stringify({ ...legacy, shards: 7 }));
  assert.equal(first.save(a), 'conflict');
  const third = new CrewStore(storage), c = third.open();
  assert.equal(c.heroes[0].shards, 7);
  assert.equal(third.save(c), '');
  assert.equal(second.save(b), 'conflict');
  assert.equal(third.backup().raw, storage.getItem(LEGACY));
  assert.deepEqual(third.backup().account, c);
  assert.deepEqual(storage.writes, [SAVE, BACKUP]);
});

test('a reset keeps the exact running equipment and never discards another hero on recovery', () => {
  const storage = memory(), tab = new CrewStore(storage), crew = tab.open();
  const hero = crew.heroes[0];
  hero.shards += 31;
  hero.bag.push(makeSignature(12, 'doves'));
  const next = { ...crew, heroes: [fresh()] };
  assert.equal(tab.save(next, crew), '');
  assert.deepEqual(storage.writes, [BACKUP, SAVE]);
  const copy = tab.backup();
  assert.equal(copy.reason, 'reset');
  assert.deepEqual(copy.account, crew);
  const restored = mergeAccount(next, copy.account);
  assert.equal(tab.save(restored), '');
  assert.equal(restored.active, 1);
  assert.deepEqual(restored.heroes, [next.heroes[0], hero]);
  assert.deepEqual(tab.backup(), copy);
  assert.deepEqual(new CrewStore(storage).open(), restored);
});

test('manual replacement and reset check the exact recovery slot shown at confirmation', () => {
  const storage = memory(), tab = new CrewStore(storage), crew = tab.open();
  const next = { ...crew, heroes: [fresh()] };
  const copy = raw => JSON.stringify({ v: 1, at: 42, reason: 'manual', raw });
  const old = copy(fixture), newer = copy(JSON.stringify(next));
  for (const [previous, current] of [[null, old], [old, newer], [old, null], ['bad', 'changed'], ['bad', newer]]) {
    storage.values.set(BACKUP, previous);
    const version = tab.backupVersion();
    storage.values.set(BACKUP, current);
    assert.equal(tab.keep(crew, 'manual', version), 'backupChanged');
    assert.equal(tab.save(next, crew, version), 'backupChanged');
    assert.equal(tab.backupVersion(), current);
    assert.equal(storage.getItem(SAVE), fixture);
    assert.deepEqual(storage.writes, []);
  }
  // Reviewing the updated copy permits the original action to be retried.
  assert.equal(tab.save(next, crew, tab.backupVersion()), '');
  assert.deepEqual(storage.writes, [BACKUP, SAVE]);
  assert.deepEqual(tab.backup().account, crew);
});

test('failed writes keep the last readable crew, failed optional backups allow normal saving', () => {
  const storage = memory(), tab = new CrewStore(storage), crew = tab.open();
  crew.heroes[0].shards++;
  storage.full = SAVE;
  assert.equal(tab.save(crew), 'storage');
  assert.equal(storage.getItem(SAVE), fixture);
  storage.denied = true;
  assert.equal(tab.save(crew), 'storage');
  storage.denied = false;
  storage.full = BACKUP;
  assert.equal(tab.save({ ...crew, heroes: [fresh()] }, crew), 'backup');
  assert.equal(storage.getItem(SAVE), fixture);
  assert.equal(tab.save(crew), '');
  assert.deepEqual(new CrewStore(storage).open(), crew);
  assert.equal(tab.backup(), null);
  storage.full = null;
  assert.equal(tab.keep(crew), '');
  const copy = tab.backup();
  assert.deepEqual(copy.account, crew);
  assert.equal(tab.keep({ ...crew, v: 3 }), 'backup');
  assert.deepEqual(tab.backup(), copy);
});

test('unrecognised data stays protected and a bad candidate never replaces a readable crew', () => {
  for (const raw of ['', '{invalid', '{"v":3}']) {
    const storage = memory(raw), tab = new CrewStore(storage);
    assert.throws(() => tab.open());
    assert.equal(tab.original, raw);
    assert.equal(tab.save(newAccount()), 'protected');
    assert.equal(tab.keep(newAccount()), 'protected');
    assert.equal(storage.getItem(SAVE), raw);
    assert.deepEqual(storage.writes, []);
  }
  const storage = memory(), tab = new CrewStore(storage), crew = tab.open();
  crew.heroes[0].lvl = NaN;
  assert.equal(tab.save(crew), 'invalid');
  assert.equal(storage.getItem(SAVE), fixture);
  assert.throws(() => readBackup('{'));
  assert.throws(() => readBackup(JSON.stringify({ v: 1, reason: 'reset', at: 4, raw: '{}' })));
  assert.throws(() => readBackup(JSON.stringify({ v: 1, reason: 'toString', at: 6, raw: fixture })));
  assert.equal(readBackup(null), null);
});
