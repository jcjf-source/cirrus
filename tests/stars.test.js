import test from 'node:test';
import assert from 'node:assert/strict';
import { Campaign } from '../js/campaign.js';
import { starter, statsOf } from '../js/items.js';
import { ARMS, TALENTS, starArm, starNear, starPath, starStep } from '../js/stars.js';

const stars = Object.keys(TALENTS);

class StarSession extends Campaign(class {}) {
  s = { gear: { sword: starter() }, talents: { root: 1 }, lvl: 2, pts: 3 };
  stats() {
    this.st = statsOf(this.s.gear, this.s.talents, this.s.lvl);
  }
  save() {}
}

test('buying and refunding life stars preserve full, wounded and dead health', () => {
  for (const fraction of [1, 0.42, 0]) {
    const g = new StarSession();
    g.stats();
    const base = g.st.life;
    g.p = { hp: base * fraction, dead: fraction === 0 };
    for (const [star, bonus] of [['c1', 0], ['c2', 30], ['d1', 50]]) {
      assert.equal(g.chart(star), true);
      assert.equal(g.st.life, base + bonus);
      assert.ok(Math.abs(g.p.hp / g.st.life - fraction) < 1e-12);
    }
    g.resetStars();
    assert.equal(g.s.pts, 3);
    assert.equal(g.st.life, base);
    assert.ok(Math.abs(g.p.hp - base * fraction) < 1e-12);
    assert.equal(g.p.dead, fraction === 0);
  }
});

test('refunding at one life neither kills the hero nor grants free healing on repeated swaps', () => {
  const g = new StarSession();
  g.stats();
  const buy = () => ['c1', 'c2', 'd1'].forEach(k => g.chart(k));
  buy();
  g.p = { hp: 1, dead: false };
  const full = g.st.life;
  for (let n = 0; n < 50; n++) {
    g.resetStars();
    assert.ok(g.p.hp > 0 && g.p.hp < 1);
    assert.ok(Math.abs(g.p.hp - g.st.life / full) < 1e-12);
    buy();
    assert.ok(Math.abs(g.p.hp - 1) < 1e-12);
  }
  g.p.hp = full;
  g.resetStars();
  assert.equal(g.p.hp, g.st.life);
});

test('every star belongs to one arm, including the two extra keystones', () => {
  for (const k of stars) {
    if (k === 'root') assert.equal(starArm(k), 'root');
    else assert.ok(ARMS[starArm(k)], k);
  }
  assert.equal(starArm('hK'), 'c');
  assert.equal(starArm('pK'), 't');
});

test('the highlighted route costs one point per uncharted star and can use a link backwards', () => {
  assert.deepEqual(starPath({ root: 1 }, 'hK'), ['c1', 'c2', 'c4', 'c7', 'hK']);
  assert.deepEqual(starPath({ root: 1, c1: 1, c2: 1, c4: 1, c6: 1 }, 'cK'), ['c5', 'cK']);
  assert.deepEqual(starPath({ root: 1 }, 'root'), []);
  assert.deepEqual(starPath({ root: 1 }, 'missing'), []);
  assert.deepEqual(starPath({}, 'eK'), []);
});

test('all routes are shortest, stable across save order and can be bought one star at a time', () => {
  for (const seed of stars) {
    const taken = ['root', ...starPath({ root: 1 }, seed)];
    const talents = Object.freeze(Object.fromEntries(taken.map(k => [k, 1])));
    const reversed = Object.fromEntries(Object.entries(talents).reverse());
    const distance = Object.fromEntries(taken.map(k => [k, 0])), queue = [...taken];
    for (const k of queue) for (const n of starNear(k)) {
      if (n in distance) continue;
      distance[n] = distance[k] + 1;
      queue.push(n);
    }
    for (const k of stars) {
      const path = starPath(talents, k), bought = { ...talents };
      assert.equal(path.length, distance[k]);
      assert.deepEqual(path, starPath(reversed, k));
      for (const n of path) {
        assert.ok(!bought[n] && starNear(n).some(prev => bought[prev]));
        bought[n] = 1;
      }
      assert.equal(bought[k], 1);
    }
  }
});

test('arrow navigation can reach every star from every starting point', () => {
  const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const moves = Object.fromEntries(stars.map(k => [k, directions.map(([x, y]) => starStep(k, x, y))]));
  for (const k of stars) {
    const seen = new Set([k]);
    for (const n of seen) for (const next of moves[n]) seen.add(next);
    assert.equal(seen.size, stars.length, k);
  }
  assert.equal(starStep('root', 0, -1), 'e1');
  assert.equal(starStep('root', 0, 1), 'd1');
  assert.equal(starStep('eK', 0, -1), 'e17');
  assert.equal(starStep('eC', 0, -1), 'eC');
});
