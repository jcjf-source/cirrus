import test from 'node:test';
import assert from 'node:assert/strict';
import { bossImpact, bossLife, bossRecovery, lethalMove, riposteDamage, scaleHp, telegraphScale } from '../js/realms.js';
import { BOSSES } from '../js/bosses.js';
import { FOES } from '../js/data.js';
import { grow, itemLevel } from '../js/items.js';

const dropPower = threat => grow(itemLevel(threat, 40));

test('base life keeps the opening ten threats, then follows same-threat drops', () => {
  for (let t = 0; t <= 9; t++) {
    assert.equal(scaleHp(t), 1.8 ** Math.min(t, 4) * 1.4 ** Math.max(0, t - 4));
  }
  for (let t = 10; t <= 80; t++) {
    assert.ok(scaleHp(t) > scaleHp(t - 1));
    assert.ok(Math.abs(scaleHp(t) / scaleHp(t - 1) - dropPower(t) / dropPower(t - 1)) < 1e-10);
  }
});

test('a 3.4M crit takes about 5.2% off Tier 25 Pascal and equivalent hits keep their value', () => {
  const hp = t => bossLife(BOSSES.pascal.hp * scaleHp(t), false, t, t).max;
  const share = 3400000 / hp(24);
  assert.ok(share > 0.052 && share < 0.053);
  for (const t of [15, 16, 39, 59, 79]) {
    const crit = 3400000 * dropPower(t) / dropPower(24);
    assert.ok(Math.abs(crit / hp(t) - share) < 1e-10);
  }
});

test('life climbs with threat while timed checks keep their original targets', () => {
  assert.deepEqual(bossLife(FOES.boss.hp, true), { baseLife: 6232, max: 21812, hp: 21812 });
  assert.equal(bossLife(BOSSES.doves.hp, false).hp, 17200);
  for (const { hp = FOES.boss.hp } of Object.values(BOSSES)) {
    let prior = 0;
    for (let tier = 0; tier <= 24; tier++) {
      const base = hp * scaleHp(tier) * 1.35, b = bossLife(base, false, tier);
      assert.equal(b.baseLife, base);
      assert.equal(b.hp, b.max);
      assert.ok(b.max > prior);
      assert.ok(Math.abs(b.max / base - ([4, 4, 4, 3.6, 3.2][tier] ?? 2.8)) < 1e-9);
      prior = b.max;
    }
  }
});

test('higher rematches add pressure without changing low tiers, timing targets or the opening fight', () => {
  const base = 4300;
  for (const offset of [0, 1, 2, 4, 12]) {
    let last = 0;
    for (let tier = 0; tier <= 60; tier++) {
      const threat = tier + offset, scaled = base * scaleHp(threat);
      const standard = bossLife(scaled, false, threat), high = bossLife(scaled, false, threat, tier);
      assert.equal(high.baseLife, standard.baseLife);
      assert.equal(high.hp, high.max);
      assert.ok(high.hp > last);
      assert.ok(high.hp <= standard.hp * 3.161);
      if (tier <= 1) assert.deepEqual(high, standard);
      if (tier === 7 && threat <= 10) assert.ok(high.hp > standard.hp * 3);
      if (tier >= 7 && threat >= 15) {
        const plateau = bossLife(1, false, 15, 7).hp / bossLife(1, false, 15).hp;
        assert.ok(Math.abs(high.hp / standard.hp - plateau) < 1e-10);
      }
      assert.deepEqual(bossLife(scaled, true, threat, tier), bossLife(scaled, true, threat));
      last = high.hp;
    }
  }
});

test('only warned attacks get extra damage, including on the opening voyage', () => {
  for (const [kind, factor] of Object.entries({ enemy: 2.5, tide: 2.2, boss: 5 })) {
    assert.equal(telegraphScale(kind, false), factor);
    assert.equal(telegraphScale(kind, true), kind === 'boss' ? 1.6 : 1.8);
  }
  for (const first of [true, false]) assert.equal(telegraphScale(undefined, first), 1);
});

test('two clean boss hits kill while small projectiles keep their own damage', () => {
  for (const life of [120, 268, 1900, 18000]) {
    const d = bossImpact(life * 0.18, life, 1);
    assert.ok(d > life / 2 && d < life);
    assert.equal(bossImpact(life * 0.1, life, 0.5), life * 0.1);
    assert.ok(bossImpact(life * 0.1, life, 1) < life / 2);
    assert.equal(bossImpact(0, life, 1), 0);
  }
  assert.ok(lethalMove('pascal', 'slam') && lethalMove('stag', 'close') && lethalMove('aurelienne', 'judge'));
  assert.ok(lethalMove('gleaner', 'reap'));
  assert.ok(!lethalMove('gleaner', 'return') && !lethalMove('stag', 'reap'));
  assert.ok(!lethalMove('aurelienne', 'beam') && !lethalMove('doves', 'flock') && !lethalMove('pippin', 'hop'));
});

test('a riposte needs a direct sword hit, respects the guard and is spent once', () => {
  const boss = { max: 10000, riposte: 3 };
  for (const hit of [{ sw: 1, proc: true }, { dot: 1 }, { src: 'whirl' }])
    assert.equal(riposteDamage(boss, 100, hit), 0);
  assert.equal(riposteDamage(boss, 0, { sw: 1 }), 0);
  assert.equal(riposteDamage(boss, 100, { sw: 1 }), 120);
  assert.equal(riposteDamage(boss, 100, { sw: 1 }), 0);
  boss.riposte = 1;
  assert.equal(riposteDamage(boss, 3, { sw: 1.75 }), 18);
});

test('hit healing shares one reserve across targets, gear changes and frame rates', () => {
  const boss = {};
  assert.equal(bossRecovery(boss, 2, 1000, 500), 50);
  assert.equal(bossRecovery(boss, 2, 2000, 500), 0);
  assert.equal(bossRecovery(boss, 3, 2000, 500), 40);
  assert.equal(bossRecovery(boss, 20, 1000, 500), 50);
  for (const hz of [20, 30, 60, 120]) {
    const b = {};
    let total = 0;
    for (let f = 0; f <= 10 * hz; f++) total += bossRecovery(b, f / hz, 1000, 500);
    assert.ok(Math.abs(total - 250) < 1e-8);
  }
});
