import assert from 'node:assert/strict';
import test from 'node:test';
import { fresh } from '../js/saves.js';
import { DropTable } from '../js/drop_table.js';
import { lootAudit } from '../tools/loot-audit.mjs';

test('a reserved power replaces exactly one unrestricted rare and keeps the sword roll', t => {
  const g = new (DropTable(class {}))();
  g.s = fresh();
  g.luck = () => 1;
  g.make = (r, slot, up) => [r, slot, up];
  const next = t.mock.method(Math, 'random', () => 0.99);
  const rare = [2, null, 1], sword = [2, 'sword', 1], magic = [1, null, 1], mythic = [3, null, 1];
  assert.deepEqual(g.bossDrops(null), [mythic, sword, rare, magic, magic]);
  assert.equal(next.mock.callCount(), 0);
  g.s.first = false;
  assert.deepEqual(g.bossDrops(null), [rare, sword, rare, magic, magic]);
  assert.deepEqual(g.bossDrops({}), [rare, sword, magic, magic]);
  next.mock.mockImplementation(() => 0.1);
  assert.deepEqual(g.bossDrops({}), [mythic, sword, magic, magic]);
});

test('ordinary rolls retain rare and mythic dry streak protection and reset the right counters', t => {
  const g = new (DropTable(class {}))();
  g.s = fresh();
  g.threat = 0;
  t.mock.method(Math, 'random', () => 0.99);
  g.s.dry = { r: 11, m: 28 };
  assert.equal(g.make().rarity, 2);
  assert.deepEqual(g.s.dry, { r: 0, m: 29 });
  g.s.dry = { r: 2, m: 110 };
  assert.equal(g.make(1).rarity, 3);
  assert.deepEqual(g.s.dry, { r: 0, m: 0 });
  assert.equal(g.make(1).rarity, 1);
  assert.deepEqual(g.s.dry, { r: 1, m: 1 });
  g.localDrop(1, 1, 'helm');
  assert.deepEqual(g.s.dry, { r: 1, m: 1 });
});

test('all ten encounters pay the audited number of items under each sun and revival outcome', () => {
  const original = Math.random;
  const wins = 40;
  const { rows } = lootAudit({ wins });
  assert.equal(rows.length, 30);
  for (const { counts, mode, longest, setChance } of rows) {
    assert.equal(counts.items, 5 * wins + counts.featured);
    assert.equal(counts.trophy, mode === 'relight' ? wins : 0);
    assert.ok(counts.favoured <= counts.mythic);
    if (mode === 'carry') {
      assert.ok(counts.signature >= Math.floor(wins / 5) && longest <= 5);
      if (!setChance) assert.equal(counts.featured, 0);
    } else {
      assert.equal(counts.signature, 0);
      assert.equal(setChance, 0.6);
    }
  }
  const single = lootAudit({ wins, boss: 'doves' });
  assert.deepEqual(single.rows, rows.filter(r => r.boss === 'doves'));
  assert.equal(Math.random, original);
  for (const bad of [{ tier: 0 }, { level: 0 }, { wins: NaN }, { boss: 'lamp' }]) assert.throws(() => lootAudit(bad));
});
