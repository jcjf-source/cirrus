import test from 'node:test';
import assert from 'node:assert/strict';
import { TRIAL_BUILDS, trialGear } from '../js/trials.js';
import { PRACTICE_MAX, practiceCrew, practiceKit } from '../js/practice.js';
import { decode } from '../js/saves.js';
import { SIGNATURES } from '../js/spoils.js';
import { SLOTS, SKILLS, affixPool, affixRange, statsOf } from '../js/data.js';
import { rememberBuild, snapshot, validBuild, applyBuild } from '../js/loadouts.js';

function testCrew(kit, level, eclipse = false) {
  const p = practiceCrew('doves', new URLSearchParams({ kit, level, face: eclipse ? 'eclipse' : 'light' }));
  const h = p.account.heroes[0];
  practiceKit(h, p.kit, p);
  return { p, h };
}

test('the five trials cover every signature, both faces and legal skill and star choices at every level', () => {
  const ids = new Set();
  assert.equal(Object.keys(TRIAL_BUILDS).length, 5);
  for (const [id, t] of Object.entries(TRIAL_BUILDS)) {
    for (let level = 1; level <= PRACTICE_MAX; level++) {
      const { h, p } = testCrew(id, level, level % 2 === 0);
      assert.equal(h.lvl, level);
      assert.equal(h.pts, Math.max(0, level - t.stars.split(' ').length));
      assert.equal(Object.keys(h.talents).length - 1 + h.pts, level);
      assert.ok(validBuild(snapshot(h, 0, id)));
      for (const key of Object.keys(h.mods)) assert.ok(SKILLS[key].lvl <= h.lvl);
      if (SKILLS[t.socket].lvl > level) assert.equal(h.socket, null);
      else assert.deepEqual(h.socket, { id: t.fragment, skill: t.socket, eclipse: p.eclipse });
      assert.deepEqual(Object.keys(h.gear), Object.keys(SLOTS));
      for (const it of Object.values(h.gear)) {
        if (it.signature) ids.add(it.signature);
        assert.equal(it.rarity, 2);
        assert.equal(Object.keys(it.st).length, 3);
        for (const [k, v] of Object.entries(it.st)) {
          assert.ok(affixPool(it.slot).includes(k));
          const [lo, hi] = affixRange(k, it.il);
          assert.ok(v >= lo && v <= hi);
        }
      }
      assert.deepEqual(decode(JSON.stringify(p.account)), p.account);
    }
  }
  assert.deepEqual(ids, new Set(Object.keys(SIGNATURES)));
});

test('a repeat changes item ids but never changes reference rolls, skills or stats', () => {
  for (const kit of Object.keys(TRIAL_BUILDS)) {
    const first = testCrew(kit, 11).h, second = testCrew(kit, 11).h;
    const stats = hero => statsOf(hero.gear, hero.talents, hero.lvl);
    assert.deepEqual(stats(first), stats(second));
    for (const slot of Object.keys(first.gear)) {
      const it = first.gear[slot], other = second.gear[slot];
      assert.notEqual(other.id, it.id);
      assert.deepEqual({ ...it, id: other.id }, other);
    }
  }
  assert.ok(trialGear('night', 25).sword.dmg[0] > trialGear('night', 8).sword.dmg[0]);
});

test('lowering the Practice level preserves a saved high-level outfit and restores it after levelling', () => {
  const { h, p } = testCrew('night', 11);
  const saved = rememberBuild(h, 0, 'Night sky');
  const original = structuredClone(saved);
  const sword = h.gear.sword;
  practiceKit(h, '', { level: 1 });
  assert.equal(h.lvl, 1);
  assert.equal(h.gear.sword, sword);
  assert.equal(h.socket, null);
  assert.ok(!h.mods.night);
  assert.deepEqual(saved, original);
  assert.ok(applyBuild(h, p.account.chart, 0).reason);
  practiceKit(h, 'spin', { level: 11 });
  assert.ok(h.bag.includes(sword));
  assert.ok(applyBuild(h, p.account.chart, 0).change);
  assert.equal(h.gear.sword, sword);
  assert.deepEqual(h.socket, saved.socket);
});

test('the gear-only control removes stars, modifiers and fragments without touching saved builds', () => {
  const { p, h } = testCrew('night', 11);
  const b = rememberBuild(h, 0, 'Vigil');
  practiceKit(h, 'plain', p);
  const other = testCrew('plain', 11).h;
  assert.deepEqual(h.mods, {});
  assert.deepEqual(h.talents, { root: 1 });
  assert.equal(h.socket, null);
  assert.equal(h.pts, 11);
  assert.equal(h.builds[0], b);
  assert.ok(Object.values(h.gear).every(it => it.rarity === 2 && !it.myth && !it.signature && !it.set));
  assert.deepEqual(statsOf(h.gear, h.talents, h.lvl), statsOf(other.gear, other.talents, other.lvl));
});

test('invalid Practice links keep the normal starting level and rare outfit', () => {
  for (const level of ['-5', '0', 44, 1.5, 'NaN']) {
    const { h, p } = testCrew('toString', level);
    assert.equal(p.kit, 'rare');
    assert.equal(p.level, 0);
    assert.equal(h.lvl, 8);
    assert.ok(Object.values(h.gear).every(it => !it.set && !it.signature));
  }
});
