import test from 'node:test';
import assert from 'node:assert/strict';
import { bossLife, scaleHp, telegraphScale } from '../js/realms.js';
import { BOSSES } from '../js/bosses.js';
import { FOES } from '../js/data.js';

test('boss life is four times the original encounter including the first voyage', () => {
  assert.equal(bossLife(FOES.boss.hp, true).hp, 24928);
  assert.equal(bossLife(BOSSES.doves.hp, false).hp, 17200);
  for (const { hp = FOES.boss.hp } of Object.values(BOSSES)) {
    for (const first of [true, false]) for (const tier of [0, 1, 5]) {
      const base = hp * scaleHp(tier) * 1.35;
      const original = base * (first ? 0.76 : 1);
      assert.deepEqual(bossLife(base, first), { baseLife: original, max: original * 4, hp: original * 4 });
    }
  }
});

test('only warned attacks get extra damage, including on the opening voyage', () => {
  for (const [kind, factor] of Object.entries({ enemy: 2.25, tide: 2, boss: 4.5 })) {
    assert.equal(telegraphScale(kind, false), factor);
    assert.equal(telegraphScale(kind, true), 1.6);
  }
  for (const first of [true, false]) assert.equal(telegraphScale(undefined, first), 1);
});
