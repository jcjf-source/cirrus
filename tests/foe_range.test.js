import test from 'node:test';
import assert from 'node:assert/strict';
import { CHASE_RANGE, LOST_AFTER, updateFoeRange, updateCrowdRange } from '../js/foe_range.js';

function game(touch = true, hang = false) {
  return {
    in: { touch }, hang, cancelled: 0,
    cancel(e) {
      this.cancelled++;
      // Interrupting a wind-up normally puts the attacker back in pursuit.
      if (['wind', 'charge'].includes(e.st)) e.st = 'chase';
    },
  };
}

test('a bypassed Orchard pack cannot hold the altar in combat after leaving touch range', () => {
  const g = game();
  const pack = ['gardener', 'votary', 'weaver', 'wisp'].map((kind, i) =>
    ({ kind, st: i ? 'chase' : 'wind', far: 2, pd: 25.99, hp: 42, plat: 1 }));
  for (const e of pack) assert.ok(updateFoeRange(g, e));
  assert.ok(pack.every(e => e.st !== 'idle'));
  assert.equal(g.cancelled, 0);
  for (const d of [CHASE_RANGE, 39, 120]) {
    for (const e of pack) {
      e.pd = d;
      assert.equal(updateFoeRange(g, e), false);
      assert.equal(e.st, 'idle');
      assert.equal(e.far, 0);
    }
  }
  assert.equal(g.cancelled, pack.length);
  for (const e of pack) {
    e.pd = 8;
    assert.ok(updateFoeRange(g, e));
    assert.equal(e.hp, 42);
    assert.equal(e.plat, 1);
    assert.ok(!e.dead);
  }
});

test('nearby attackers, live bosses, escorts and marching processions stay active', () => {
  for (const g of [game(), game(false), game(true, true)]) {
    for (const e of [
      { kind: 'graft', pd: 25.9, st: 'charge' },
      { kind: 'boss', pd: 80, st: 'chase' },
      { kind: 'wisp', leader: { kind: 'boss' }, pd: 54, st: 'wind' },
      { kind: 'cherub', pd: 49, st: 'march', pack: 'parade' },
    ]) {
      const before = { ...e };
      assert.ok(updateFoeRange(g, e));
      assert.deepEqual(e, before);
    }
    assert.equal(g.cancelled, 0);
  }
});

test('desktop and the Shelf retain the wider update radius, even on a large step', () => {
  for (const g of [game(false), game(true, true)]) {
    const e = { kind: 'keeper', st: 'wind', pd: 32 };
    assert.ok(updateFoeRange(g, e));
    assert.equal(g.cancelled, 0);
    e.pd = 82;
    assert.equal(updateFoeRange(g, e), false);
    assert.equal(e.st, 'idle');
    assert.equal(g.cancelled, 1);
  }
});

test('a champion vaulting onto the current island finishes its entrance from the opposite rim', () => {
  for (const g of [game(), game(false), game(true, true)]) {
    g.here = 4;
    const e = { kind: 'hart', st: 'chase', pack: 'tide', plat: 4, pd: 34.9, enter: { how: 'vault' } };
    assert.ok(updateFoeRange(g, e));
    assert.equal(e.st, 'chase');
    assert.equal(g.cancelled, 0);
    const guard = { ...e, plat: -6, home: 4 };
    assert.ok(updateFoeRange(g, guard));
    g.here = 3;
    assert.equal(updateFoeRange(g, e), false);
    assert.ok(!e.dead && e.enter);
  }
});

test('a distant crowd can cross a bridge, but eventually gives up on a stranded pursuit', () => {
  const g = { here: 5, bossAt: 5 };
  for (const kind of ['pilgrim', 'hound', 'fledge']) {
    const e = { kind, st: 'chase', pd: 65, on: 3, plat: 3, pack: '3-7', far: 0, hp: 21 };
    updateCrowdRange(g, e, LOST_AFTER - 0.5);
    assert.equal(e.st, 'chase');
    e.pd = 25;
    updateCrowdRange(g, e, 1);
    assert.equal(e.far, 0);
    e.pd = 45;
    for (let i = 0; i < 9; i++) updateCrowdRange(g, e, 0.5);
    assert.equal(e.st, 'chase');
    updateCrowdRange(g, e, 0.5);
    assert.equal(e.st, 'idle');
    assert.equal(e.hp, 21);
    assert.ok(!e.dead);
  }
});

test('pursuit expiry cannot dismiss a wave, procession, Tide, boss escort or altar defender', () => {
  const g = { here: 2, bossAt: 5 };
  for (const extra of [
    { pd: CHASE_RANGE }, { on: 2 }, { plat: 5 }, { plat: -6 }, { prey: { on: true } },
    { pack: 'court' }, { pack: 'boss' }, { pack: 'tide' }, { pack: 'parade' },
  ]) {
    const e = { st: 'chase', pd: 60, on: 1, plat: 1, far: 4, ...extra };
    updateCrowdRange(g, e, 20);
    assert.equal(e.st, 'chase');
    assert.equal(e.far, 0);
  }
});
