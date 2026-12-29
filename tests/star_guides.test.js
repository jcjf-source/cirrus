import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL_CAP, LEVEL_HORIZON, selectClass, statsOf } from '../js/data.js';
import { PATHS, pathId, pathOf, pickPath, pathRank, spentStars } from '../js/paths.js';
import { chartDraft, guideNote, pinRoute, pinnedRoute, purchaseOrder, suggestedRoute } from '../js/star_guides.js';
import { canChartStar, guidePlan, starPath, starPlan, starNear, TALENTS, ARMS, starArm, tradeStars } from '../js/stars.js';
import { fresh, newAccount, decode } from '../js/saves.js';
import { connectedStars } from '../js/loadouts.js';
import { rankNotice } from '../js/star_book.js';
import { practiceLevel } from '../js/practice.js';
import { heroSheet } from '../js/sheet.js';

afterEach(() => selectClass());
const jobs = Object.keys(PATHS);
const roundTrip = crew => decode(JSON.stringify(crew));
function starter(job, id, lvl = 8) {
  const crew = newAccount({ job }), h = crew.heroes[0];
  h.lvl = h.pts = lvl;
  pickPath(h, id);
  selectClass(h);
  return { h, crew };
}

test('three legal charts with distinct crowns, six sectors and safe routes to every star', () => {
  assert.equal(LEVEL_CAP, 40);
  assert.equal(LEVEL_HORIZON, 200);
  assert.equal(practiceLevel(40), 40);
  assert.equal(practiceLevel(41), 0);
  assert.equal(practiceLevel(200), 0);
  const crowns = new Set(), marks = new Set();
  for (const job of jobs) {
    const h = fresh(job);
    selectClass(h);
    assert.equal(Object.keys(TALENTS).length, 313);
    assert.equal(new Set(Object.values(TALENTS).map(n => n.name)).size, 313);
    for (const arm of Object.keys(ARMS)) {
      const band = Object.keys(TALENTS).filter(k => starArm(k) === arm);
      const count = attr => band.filter(k => TALENTS[k][attr]).length;
      assert.equal(band.length, 52);
      assert.equal(count('crown'), 1);
      assert.equal(count('key'), 2);
      const crown = TALENTS[arm + 'C'];
      crowns.add(crown.name);
      marks.add(Object.keys(crown.st)[0]);
      const path = starPath(h.talents, arm + 'C', true);
      assert.ok(path.length > 8 && path.length <= 14);
    }
    for (const k of Object.keys(TALENTS)) {
      if (k === 'root') continue;
      const path = starPath(h.talents, k, true);
      assert.equal(path.at(-1), k);
      assert.ok(connectedStars(path));
      assert.ok(path.slice(0, -1).every(id => !TALENTS[id].key && !TALENTS[id].crown));
      assert.ok(path.length <= LEVEL_CAP);
    }
  }
  assert.equal(crowns.size, 18);
  assert.equal(marks.size, 18);
});

for (const [job, group] of Object.entries(PATHS)) {
  test(job + ' guides can be followed one purchase at a time and still leave meaningful choices at 200', () => {
    const earlier = [];
    for (const id of Object.keys(group)) {
      const { h } = starter(job, id);
      assert.ok(guideNote(h));
      const list = suggestedRoute(id);
      assert.equal(new Set(list).size, LEVEL_HORIZON);
      assert.equal(list.length, LEVEL_HORIZON);
      assert.ok(Object.isFrozen(list));
      for (const previous of earlier) {
        for (const n of [40,200]) {
          const other = new Set(previous.slice(0,n));
          assert.ok(list.slice(0,n).filter(k => other.has(k)).length < n * .8, id);
        }
      }
      earlier.push(list);
      const study = chartDraft(h, LEVEL_HORIZON);
      for (const [i, k] of list.entries()) {
        assert.ok(canChartStar(study, k), [id, i, k].join(' '));
        const step = starPlan(study, 'route', k, true);
        assert.equal(step.cost, 1);
        assert.ok(step.apply(study));
        assert.equal(study.pts, LEVEL_HORIZON - i - 1);
        if (i === 39) assert.ok(Object.keys(study.talents).filter(q => TALENTS[q].crown).length >= 2);
      }
      assert.equal(spentStars(study), LEVEL_HORIZON);
      assert.equal(study.pts, 0);
      assert.equal(pathRank(study), 5);
      const st = statsOf(study.gear, study.talents, LEVEL_HORIZON);
      for (const k of ['life', 'min', 'max', 'worth', 'dps']) assert.ok(st[k] > 0 && Number.isFinite(st[k]));
      assert.ok(st.evade <= .35 && st.cdr <= .5 && st.skillcrit <= .8);
      const sheet = heroSheet(study, 1);
      assert.ok(Object.values(sheet.skills).length === 6);
      assert.deepEqual(purchaseOrder(study.talents), list);
    }
  });

  test(job + ' can keep a separate plan on each path and follow it safely with only eight points', () => {
    const { h, crew } = starter(job, Object.keys(group)[0]);
    for (const id of Object.keys(group)) {
      pickPath(h, id);
      const before = structuredClone(h), draft = chartDraft(h, LEVEL_HORIZON);
      const route = guidePlan(draft, suggestedRoute(id));
      assert.equal(route.cost, LEVEL_HORIZON);
      assert.ok(route.apply(draft));
      draft.gear.sword.id++;
      draft.mods.whirl = 'unrelated';
      assert.deepEqual(h, before);
      assert.ok(pinRoute(h, draft));
      assert.equal(pinnedRoute(h).stars.length, LEVEL_HORIZON);
      assert.ok(route.undo(draft));
      assert.deepEqual(pinnedRoute(h).stars, suggestedRoute(id));
      assert.equal(spentStars(chartDraft(h, LEVEL_CAP)), LEVEL_CAP);
      assert.equal(spentStars(h), 0);
    }
    const live = roundTrip(crew).heroes[0];
    assert.deepEqual(live.starPlans, h.starPlans);
    for (const id of Object.keys(group)) {
      pickPath(live, id);
      const pinned = pinnedRoute(live), take = guidePlan(live, pinned.stars);
      assert.deepEqual(take.gained, suggestedRoute(id).slice(0, 8));
      assert.ok(!take.apply(h));
      assert.ok(take.apply(live));
      assert.equal(pathRank(live), 3);
      assert.ok(!take.apply(live));
      assert.equal(guidePlan(live, pinned.stars), null);
      assert.ok(take.undo(live));
      assert.ok(!take.undo(live));
      assert.equal(live.pts, 8);
      assert.equal(live.lvl, 8);
      assert.equal(pathRank(live), 1);
      assert.equal(pinnedRoute(live), pinned);
    }
  });
}

test('a guide respects a different live route, refuses stale purchases, and a pin restores legal order after a trade', () => {
  const { h, crew } = starter('penitent', 'cantor', LEVEL_CAP);
  const before = starPlan(h, 'route', 'bC', true);
  assert.ok(before.apply(h));
  const list = suggestedRoute(pathId(h)), pending = guidePlan(h, list);
  assert.equal(pending.cost, h.pts);
  assert.ok(starPlan(h, 'route', 'w1', true).apply(h));
  assert.ok(!pending.apply(h));
  assert.ok(guidePlan(h, list).apply(h));
  assert.ok(h.talents.bC && h.talents.w1);
  assert.equal(spentStars(h), LEVEL_CAP);
  const cut = tradeStars(h, 'e1', ['b1']);
  assert.ok(cut.affordable && cut.apply(h));
  const beforeOrder = Object.keys(h.talents);
  h.talents = Object.fromEntries(beforeOrder.reverse().map(k => [k, 1]));
  const refreshed = chartDraft(h, LEVEL_CAP);
  assert.ok(pinRoute(h, refreshed));
  const seen = new Set(['root']);
  for (const k of pinnedRoute(roundTrip(crew).heroes[0]).stars) {
    assert.ok(starNear(k).some(q => seen.has(q)));
    seen.add(k);
  }
  assert.ok(cut.undo(h));
});

test('the review names every path talent lost or gained across a rank boundary', () => {
  const { h } = starter('penitent', 'cantor', LEVEL_CAP);
  const all = guidePlan(h, suggestedRoute('cantor'));
  const gifts = pathOf(h).talents.map(t => t[0]);
  const notice = rankNotice(h, all.after);
  assert.match(notice, /Unlock/);
  assert.ok(!notice.includes(gifts[0]));
  for (const name of gifts.slice(1)) assert.ok(notice.includes(name));
  assert.ok(all.apply(h));
  assert.equal(rankNotice(h,h.talents), '');
  const lost = rankNotice(h, chartDraft(h, 40, {stars: suggestedRoute('cantor').slice(0,26)}).talents);
  assert.match(lost, /Lose/);
  assert.ok(lost.includes(gifts.at(-1)) && !lost.includes(gifts.at(-2)));
});

test('disconnected purchases, fake points, stale path IDs and future levels never enter the live save', () => {
  const { h, crew } = starter('gladiator', 'revenant');
  const draft = chartDraft(h, LEVEL_HORIZON), list = suggestedRoute('revenant');
  assert.equal(chartDraft(h, 41), null);
  assert.equal(pinRoute(h, draft), false);
  assert.equal(purchaseOrder({ root: 1, cC: 1 }), null);
  assert.ok(guidePlan(draft, list).apply(draft));
  for (const change of [{ job: 'penitent' }, { path: 'gaoler' }, { lvl: 100 }, { pts: 5 }, { pts: null }, { talents: { root: 1, c1: 0 } }]) {
    assert.equal(pinRoute(h, { ...draft, ...change }), false);
    assert.ok(!h.starPlans);
  }
  const bad = [{level: 200, stars: ['root']}, {level: 40, stars: ['c1','c1']},
    {level: 200, stars: ['c3','c1']}, {level: 40, stars: list}, {level: 200, stars: []},
    {level: 200, stars: ['__proto__']}, {level: 41, stars: ['c1']}, {level: 40, stars: ['cC']}];
  for (const plan of bad) {
    h.starPlans = { revenant: plan };
    assert.throws(() => roundTrip(crew));
  }
  h.starPlans = { gaoler: { level: 40, stars: ['c1'] } };
  assert.throws(() => roundTrip(crew));
  delete h.starPlans;
  for (const change of [{ lvl: 41 }, { lvl: 200, pts: 200 }, { talents: {root: 1, cC: 1} },
    { talents: {root: 1, c1: 0}, pts: 7 }, { talents: {root: 1, c1: 1} }]) {
    const other = structuredClone(crew);
    Object.assign(other.heroes[0], change);
    assert.throws(() => roundTrip(other));
  }
});
