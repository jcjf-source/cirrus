import test from 'node:test';
import assert from 'node:assert/strict';
import { Campaign } from '../js/campaign.js';
import { fresh, newAccount, decode } from '../js/saves.js';
import { snapshot, validBuild } from '../js/loadouts.js';
import { statsOf } from '../js/items.js';
import { TALENTS, starNear, starPath, tradeStars } from '../js/stars.js';

const build = (list, pts = 0) => {
  const talents = Object.fromEntries(('root ' + list).trim().split(' ').map(k => [k, 1]));
  return { ...fresh(), talents, pts, lvl: Object.keys(talents).length - 1 + pts };
};
const motion = 'c1 c3 c5 c6 t1 t3 t5 tK';

test('a free swap and a full branch exchange each preserve totals, save data and undo', () => {
  const crew = newAccount(), hero = Object.assign(crew.heroes[0], build(motion));
  hero.builds = [snapshot(hero, 0, 'Before')];
  const original = structuredClone(hero);
  for (const [goal, cut, gained, removed] of [
    ['cK', 'c6', ['cK'], ['c6']],
    ['eK', 't1', ['e1', 'e2', 'e4', 'eK'], ['t1', 't3', 't5', 'tK']],
  ]) {
    const plan = tradeStars(hero, goal, [cut]);
    assert.equal(plan.cost, 0);
    assert.deepEqual(plan.gained, gained);
    assert.deepEqual(plan.removed, removed);
    assert.deepEqual(hero, original);
    assert.ok(plan.apply(hero));
    assert.equal(hero.pts, 0);
    assert.equal(plan.current(hero), false);
    assert.equal(plan.apply(hero), false);
    const restored = decode(JSON.stringify(crew)).heroes[0];
    assert.deepEqual(restored.talents, plan.after);
    assert.equal(restored.pts, 0);
    assert.deepEqual(restored.builds[0], original.builds[0]);
    assert.ok(validBuild(snapshot(restored, 1, 'After')));
    assert.equal(plan.undo(restored), false);
    assert.ok(plan.undo(hero));
    assert.equal(plan.undo(hero), false);
    assert.deepEqual(hero, original);
  }
});

test('a reroute preserves loops, spare stars and branches held up by a neighbouring arm', () => {
  const bridge = build('b1 b2 b3 b6 e4 e2 e1 eK');
  const linked = tradeStars(bridge, 'bK2', ['b2']);
  assert.deepEqual(linked.removed, ['b2']);
  assert.deepEqual(linked.gained, ['bK2']);
  assert.ok(linked.apply(bridge));
  assert.ok(validBuild(snapshot(bridge, 0, 'Bridge')));
  const loop = build('c1 c2 c4 c6 c5 c7 hK');
  const reroute = tradeStars(loop, 'cK', ['c4']);
  assert.deepEqual(reroute.gained, ['c3', 'cK']);
  assert.deepEqual(reroute.removed, ['c4', 'c7', 'hK']);
  assert.ok(reroute.apply(loop));
  assert.equal(loop.pts, 1);
  assert.equal(loop.talents.c6, 1);
  assert.equal(loop.talents.c5, 1);
  assert.ok(validBuild(snapshot(loop, 0, 'Loop')));
});

test('a more expensive route previews the extra cost and refuses insufficient or stale selections', () => {
  const hero = build('e1 e2 e4 b6 bK t1 t3 t5 tK');
  const before = structuredClone(hero);
  const plan = tradeStars(hero, 'eK', ['e2']);
  assert.deepEqual(plan.gained, ['e3', 'e5', 'eK']);
  assert.deepEqual(plan.removed, ['e2']);
  assert.equal(plan.cost, 2);
  assert.equal(plan.affordable, false);
  assert.equal(plan.apply(hero), false);
  const valid = tradeStars(hero, 'eK', ['e2', 't5']);
  assert.equal(valid.cost, 0);
  assert.equal(valid.apply(before), false);
  assert.deepEqual(hero, before);
  hero.pts += 2;
  assert.equal(plan.apply(hero), false);
  assert.equal(valid.current(hero), false);
  assert.equal(valid.apply(hero), false);
  const freshPlan = tradeStars(hero, 'eK', ['e2']);
  assert.ok(freshPlan.apply(hero));
  assert.equal(hero.pts, 0);
  hero.talents.d1 = 1;
  assert.equal(freshPlan.undo(hero), false);
});

test('invalid cuts and unaffordable destinations cannot strand a hero or introduce unintended keystones', () => {
  const hero = build(motion), old = structuredClone(hero);
  for (const release of [['root'], ['c1', 'c1'], ['e1'], ['toString'], ['unknown'], null, [['c1']], 'c1']) {
    assert.equal(tradeStars(hero, 'eK', release), null);
  }
  for (const k of ['root', 'tK', '__proto__', 'none', ['cK']]) assert.equal(tradeStars(hero, k), null);
  assert.equal(tradeStars(build('c1'), 'tK', ['c1']), null);
  assert.equal(tradeStars(hero, 'cK', ['c5', 'c11']), null);
  assert.equal(tradeStars(build('c1 c3 c5 c6'), 'cK', ['c1']), null);
  assert.equal(tradeStars(hero, 'cK', ['c1']).affordable, false);
  assert.ok(tradeStars(hero, 'cK', ['c1']).gained.includes('b1'));
  assert.deepEqual(hero, old);
});

test('every keystone can be reached on a full budget with only the stated gains and refunds', () => {
  const keys = Object.keys(TALENTS).filter(k => TALENTS[k].key);
  const start = build(motion + ' b1 b2 b3 b6 e4 e2 e1 eK d1 d2 d4 w1 w2 w3 w6 wK');
  assert.ok(validBuild(snapshot(start, 0, 'Start')));
  for (const goal of keys) {
    const hero = structuredClone(start);
    if (hero.talents[goal]) {
      delete hero.talents[goal];
      hero.pts++;
    }
    const base = structuredClone(hero);
    const path = starPath({ root: 1 }, goal);
    const possible = Object.keys(hero.talents).filter(k => k !== 'root' && !path.includes(k));
    let count = 0;
    for (let i = 0; i < possible.length; i++) {
      const plan = tradeStars(hero, goal, possible.slice(0, i + 1));
      assert.ok(plan);
      assert.ok(plan.gained.every(k => !hero.talents[k] && (k === goal || !TALENTS[k].key)));
      assert.ok(plan.removed.every(k => hero.talents[k] && !plan.after[k]));
      if (!plan.affordable) {
        assert.equal(plan.apply(hero), false);
        continue;
      }
      assert.ok(plan.apply(hero));
      assert.ok(hero.talents[goal]);
      assert.equal(hero.pts + Object.keys(hero.talents).length - 1, hero.lvl);
      const connected = new Set(['root']);
      for (const k of connected) for (const q of starNear(k)) if (hero.talents[q]) connected.add(q);
      assert.equal(connected.size, Object.keys(hero.talents).length);
      assert.ok(validBuild(snapshot(hero, 0, 'Test')));
      assert.ok(plan.undo(hero));
      assert.deepEqual(hero, base);
      count++;
    }
    assert.ok(count > 0, goal);
  }
});

test('reassigning and undoing a keystone never refill health, skills or the extra roll', () => {
  class Stars extends Campaign(class {}) {
    s = build(motion);
    saves = 0;
    stats() { this.st = statsOf(this.s.gear, this.s.talents, this.s.lvl); }
    save() { this.saves++; }
  }
  const g = new Stars();
  g.stats();
  g.p = { hp: g.st.life * 0.29, dodges: 2, dodgeT: 0, sure: true, sureFrom: 'motion', cds: { night: 7 }, um: 14 };
  const swap = tradeStars(g.s, 'eK', ['t1']);
  assert.ok(g.applyStarPlan(swap));
  assert.equal(g.saves, 1);
  assert.equal(g.p.dodges, 1);
  assert.equal(g.p.sure, false);
  assert.equal(g.applyStarPlan(swap), false);
  assert.ok(g.applyStarPlan(swap, true));
  assert.equal(g.p.dodges, 1);
  assert.equal(g.p.cds.night, 7);
  assert.equal(g.p.um, 14);
  assert.ok(Math.abs(g.p.hp / g.st.life - 0.29) < 1e-10);
  assert.equal(g.saves, 2);
});
