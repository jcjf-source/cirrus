import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Campaign } from '../js/campaign.js';
import { decode, fresh, newAccount } from '../js/saves.js';
import { snapshot, planBuild, validBuild } from '../js/loadouts.js';
import { statsOf } from '../js/items.js';
import { ARMS, TALENTS, STAR_LINKS, starArm, starNear, starPath, starPlan, starRefund } from '../js/stars.js';

const stars = Object.keys(TALENTS);
const taken = list => Object.fromEntries(('root ' + list).trim().split(' ').map(k => [k, 1]));

test('six constellations offer two illustrated keystones each without a compulsory trade-off', () => {
  for (const arm of Object.keys(ARMS)) {
    const choices = stars.filter(k => starArm(k) === arm);
    assert.equal(choices.length, 52);
    assert.equal(choices.filter(k => TALENTS[k].crown).length, 1);
    assert.equal(choices.filter(k => TALENTS[k].key).length, 2);
  }
  assert.equal(new Set(Object.values(TALENTS).map(t => t.name)).size, stars.length);
  for (const k of stars) {
    const star = TALENTS[k];
    if (k !== 'root') assert.ok(Object.keys(star.st).length > 0, k);
    assert.ok(starPath({ root: 1 }, k).slice(0, -1).every(id => !TALENTS[id].key && !TALENTS[id].crown), k);
    if (star.key) {
      const img = readFileSync(new URL(`../art/ui/star-key-${k}.webp`, import.meta.url));
      assert.equal(img.toString('ascii', 8, 12), 'WEBP', k);
    }
  }
});

test('the full chart has distinct targets, no duplicate paths and no crossing links', () => {
  const distance = (a, b) => Math.hypot(TALENTS[a].x - TALENTS[b].x, TALENTS[a].y - TALENTS[b].y);
  const side = ([a, b], k) => {
    const [u, v, p] = [a, b, k].map(id => TALENTS[id]);
    return (v.x - u.x) * (p.y - u.y) - (v.y - u.y) * (p.x - u.x);
  };
  const crosses = (pair, [a, b]) => side(pair, a) * side(pair, b) < 0;
  for (const a of stars) {
    assert.equal(new Set(starNear(a)).size, starNear(a).length);
    for (const b of stars) if (a < b) {
      assert.ok(distance(a, b) >= (TALENTS[a].key || TALENTS[b].key ? 11 : 8.9), a + ' ' + b);
    }
  }
  for (const pair of STAR_LINKS) {
    assert.notEqual(...pair);
    for (const other of STAR_LINKS) {
      assert.ok(!(crosses(pair, other) && crosses(other, pair)), pair + ' and ' + other);
    }
  }
});

test('the original 45 stars and all their links still work in saved builds', () => {
  const paths = [
    'root c1 c2 c4 c7 hK', 'c1 c3 c5 cK', 'c4 c6 c5',
    'root t1 t2 t4 t7 pK', 't1 t3 t5 tK', 't4 t6 t5',
    'root b1 b2 b3 b6 bK b5 b4 b2', 'b6 e4',
    'root w1 w2 w3 w6 wK w5 w4 w2', 'w6 e5',
    'root e1 e2 e4 eK e5 e3 e1', 'e4 e6 e5',
    'root d1 d2 d4 dK d5 d3 d1',
  ];
  const crew = newAccount(), hero = crew.heroes[0];
  hero.lvl = 40;
  hero.talents = taken(paths.slice(0, 6).join(' '));
  hero.pts = 41 - Object.keys(hero.talents).length;
  hero.builds = [snapshot(hero, 0, 'Old sky')];
  const reloaded = decode(JSON.stringify(crew)).heroes[0];
  assert.deepEqual(reloaded.talents, hero.talents);
  assert.ok(validBuild(reloaded.builds[0]));
  assert.ok(starPlan(reloaded, 'reset').apply(reloaded));
  assert.deepEqual(planBuild(reloaded, {}, reloaded.builds[0]).change.talents, hero.talents);
  for (const path of paths) {
    const ids = path.split(' ');
    for (let i = 1; i < ids.length; i++) assert.ok(starNear(ids[i - 1]).includes(ids[i]), path);
  }
});

test('a route charges its exact cost once, rejects stale previews and cannot be undone on another hero', () => {
  const hero = { ...fresh(), pts: 3 }, first = structuredClone(hero);
  const tooFar = starPlan(hero, 'route', 'bK2');
  assert.equal(tooFar.affordable, false);
  assert.equal(tooFar.cost, 5);
  assert.equal(tooFar.apply(hero), false);
  assert.deepEqual(hero, first);
  hero.pts = 5;
  const plan = starPlan(hero, 'route', 'bK2');
  assert.equal(tooFar.apply(hero), false);
  assert.equal(plan.apply(structuredClone(hero)), false);
  const stale = starPlan(hero, 'route', 'eK');
  assert.ok(plan.apply(hero));
  assert.equal(plan.apply(hero), false);
  assert.equal(stale.apply(hero), false);
  assert.equal(hero.pts, 0);
  assert.equal(hero.talents.bK2, 1);
  assert.equal(plan.undo(structuredClone(hero)), false);
  assert.ok(plan.undo(hero));
  assert.equal(plan.undo(hero), false);
  assert.equal(plan.apply(hero), false);
  assert.equal(hero.pts, 5);
  assert.deepEqual(hero.talents, first.talents);
  assert.equal(starPlan(hero, 'reset'), null);
  assert.equal(starPlan(hero, 'refund', 'root'), null);
  assert.equal(starPlan(hero, 'route', '__proto__'), null);
});

test('refund only returns stars cut off from Duskborn, even across a link in another arm', () => {
  const talents = taken('c1 c2 c3 c4 c5 c6 c7 hK cK b1 b2 b3 b6 e4 e2 e1 eK');
  assert.deepEqual(starRefund(talents, 'c2'), ['c2']);
  assert.deepEqual(starRefund(talents, 'c4'), ['c4', 'c7', 'hK']);
  assert.deepEqual(starRefund(talents, 'b1'), ['b1']);
  assert.deepEqual(starRefund(talents, 'e2'), ['e2']);
  assert.deepEqual(starRefund(talents, 'eK'), ['eK']);
  const hero = { ...fresh(), talents, pts: 0 };
  const plan = starPlan(hero, 'refund', 'c4');
  assert.equal(plan.cost, -3);
  assert.equal(plan.after.c7, undefined);
  assert.ok(plan.apply(hero));
  assert.equal(hero.pts, 3);
  assert.ok(validBuild(snapshot(hero, 0, 'Loops')));
  hero.talents.d1 = 1;
  assert.equal(plan.undo(hero), false);
});

test('route, branch refund and undo each save once and never refill life, skills, or a second dodge', () => {
  class Stars extends Campaign(class {}) {
    s = { ...fresh(), lvl: 40, pts: 40 };
    saves = 0;
    stats() { this.st = statsOf(this.s.gear, this.s.talents, this.s.lvl); }
    save() { this.saves++; }
  }
  const g = new Stars();
  g.stats();
  g.p = { hp: 0.35 * g.st.life, dodges: 0, dodgeT: 0.3, cds: { night: 8 }, flasks: 1, um: 29 };
  const route = starPlan(g.s, 'route', 'tK');
  assert.ok(g.applyStarPlan(route));
  assert.equal(g.saves, 1);
  assert.equal(g.p.dodges, 0);
  assert.equal(g.p.dodgeT, 0.3);
  g.p.dodges = 2;
  g.p.sure = true;
  g.p.sureFrom = 'motion';
  const cut = starPlan(g.s, 'refund', 't1');
  assert.ok(g.applyStarPlan(cut));
  assert.equal(g.p.dodges, 1);
  assert.equal(g.p.sure, false);
  assert.ok(g.applyStarPlan(cut, true));
  assert.equal(g.p.dodges, 1);
  assert.equal(g.p.dodgeT, 0);
  assert.ok(Math.abs(g.p.hp / g.st.life - 0.35) < 1e-10);
  assert.equal(g.p.cds.night, 8);
  assert.equal(g.p.flasks, 1);
  assert.equal(g.p.um, 29);
  assert.equal(g.saves, 3);
  assert.equal(g.applyStarPlan(cut, true), false);
  assert.equal(g.saves, 3);
});
