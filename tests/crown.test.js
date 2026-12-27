import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES, inCampaign, voyage } from '../js/atlas.js';
import { decode, newAccount, mergeAccount } from '../js/saves.js';
import { CROWNS, canSeeRuns, finishCourt, loseRun, missingCourts, newRun, nextCourt, recordKey,
  resumeCrown, runLive, startCourt, timeText, validCrowns } from '../js/crown.js';

function setup() {
  const account = newAccount(), chart = account.chart, h = account.heroes[0];
  for (const id of CROWNS.ten.stops) chart.records[id] = 1;
  h.best = 7;
  return { account, chart, h };
}

function complete(env, { key = 'shelf', tier = 0, relight = false, seconds = 25, hits = 0, flasks = 3, practice = false } = {}) {
  const { chart, h } = env;
  const run = newRun(key, tier, relight);
  const ids = CROWNS[key].stops;
  for (const [i, id] of ids.entries()) {
    const leg = nextCourt(chart, h, run, 12 + i);
    assert.equal(leg.node, id);
    assert.equal(leg.length, 0);
    assert.ok(inCampaign(chart, NODES[id]));
    assert.equal(leg.crown, run);
    const { crown, ...plain } = leg;
    assert.deepEqual(plain, voyage(chart, h, NODES[id], tier, relight, 12 + i));
    assert.ok(startCourt(chart, h, run, leg));
    assert.ok(runLive(run));
    assert.equal(nextCourt(chart, h, run), null);
    Object.assign(h, plain, { first: false, finished: true });
    run.flasks = flasks;
    const r = { node: id, result: 'clear', seconds, incoming: { boss: { hits } } };
    finishCourt(run, h, r, 47, 100, practice);
    finishCourt(run, h, r, 47, 100, practice);
    assert.equal(run.health, 0.47);
    assert.equal(run.splits.length, i + 1);
    assert.equal(run.ms, Math.round(seconds * 1000) * (i + 1));
    assert.equal(run.state, i === ids.length - 1 ? 'complete' : 'between');
  }
  assert.equal(runLive(run), false);
  assert.equal(nextCourt(chart, h, run), null);
  return run;
}

test('three rematch routes require their own cleared courts and stay inside the first two realms', () => {
  const a = newAccount(), h = a.heroes[0], c = a.chart;
  assert.equal(canSeeRuns(c), false);
  assert.equal(CROWNS.ten.stops.length, 10);
  assert.equal(new Set(CROWNS.ten.stops.map(id => NODES[id].boss)).size, 10);
  assert.ok(CROWNS.ten.stops.every(id => ['shelf', 'orchards'].includes(NODES[id].realm)));
  const run = newRun('shelf', 0, false);
  c.records['shelf.ruler'] = 1;
  assert.ok(canSeeRuns(c));
  assert.deepEqual(missingCourts(c, 'shelf'), ['shelf.a', 'shelf.b']);
  assert.equal(nextCourt(c, h, run), null);
  c.records['shelf.a'] = c.records['shelf.b'] = 1;
  assert.equal(nextCourt(c, h, run).node, 'shelf.a');
  assert.equal(nextCourt(c, h, newRun('ten', 0, false)), null);
  for (const [route, tier] of [['lamps', 0], ['shelf', 1], ['shelf', -1], ['shelf', 0.5]])
    assert.equal(nextCourt(c, h, newRun(route, tier, true)), null);
});

test('every stop has its normal sun, threat, rewards and direct entrance, with separate Carry and Relight records', () => {
  const env = setup();
  for (const key of Object.keys(CROWNS)) for (const relight of [false, true]) {
    const run = complete(env, { key, relight, tier: 1, seconds: 33.812, hits: 2 });
    assert.equal(run.improved, 'First victory');
    assert.equal(run.hits, CROWNS[key].stops.length * 2);
    assert.deepEqual(env.h.crowns[recordKey(key, relight)], {
      tier: 2, ms: 33812 * CROWNS[key].stops.length, wins: 1, dry: 2, untouched: 0,
    });
  }
  assert.equal(Object.keys(env.h.crowns).length, 6);
  const saved = decode(JSON.stringify(env.account));
  assert.deepEqual(saved.heroes[0].crowns, env.h.crowns);
  assert.equal(saved.heroes[0].crown, undefined);
  assert.equal(saved.heroes[0].crownStop, undefined);
  const merged = mergeAccount(newAccount(), saved);
  assert.deepEqual(merged.heroes[1].crowns, env.h.crowns);
  assert.equal(merged.heroes[0].crowns, undefined);
});

test('a lower tier never beats the highest tier, no-hit and no-drink marks keep independent high scores', () => {
  const env = setup();
  complete(env, { tier: 3, seconds: 59, hits: 1 });
  complete(env, { tier: 2, seconds: 3, flasks: 1 });
  const fastest = complete(env, { tier: 3, seconds: 50, flasks: 0, hits: 1 });
  assert.equal(fastest.improved, 'Faster time');
  assert.deepEqual(env.h.crowns['shelf.carry'], { tier: 4, ms: 150000, wins: 3, dry: 4, untouched: 3 });
  const next = complete(env, { tier: 4, seconds: 60, flasks: 2 });
  assert.equal(next.improved, 'Highest tier');
  assert.deepEqual(env.h.crowns['shelf.carry'], { tier: 5, ms: 180000, wins: 4, dry: 4, untouched: 5 });
  assert.equal(timeText(119999), '1:59.99');
  assert.equal(timeText(3600000), '60:00.00');
});

test('planning, invalid departures, a revive and practice never write a victory', () => {
  const env = setup(), { chart, h } = env;
  const run = newRun('shelf', 1, true), before = structuredClone(run);
  const v = nextCourt(chart, h, run);
  assert.deepEqual(run, before);
  for (const change of [{ length: 1 }, { tier: 3 }, { node: 'orchards.a' }, { sun: 'carry' }, { omens: [] }])
    assert.equal(startCourt(chart, h, run, { ...v, ...change }), false);
  assert.deepEqual(run, before);
  assert.ok(startCourt(chart, h, run, v));
  loseRun(run);
  finishCourt(run, h, { result: 'clear', checkpoint: true, node: v.node }, 41, 80);
  assert.equal(run.state, 'failed');
  assert.equal(run.splits.length, 0);
  assert.equal(nextCourt(chart, h, run), null);
  for (const checkpoint of [true, false]) {
    const r = newRun('shelf', 1, false);
    assert.ok(startCourt(chart, h, r, nextCourt(chart, h, r)));
    h.node = 'shelf.a';
    finishCourt(r, h, { node: h.node, result: 'clear', checkpoint, seconds: 5, incoming: {} }, checkpoint ? 10 : 0, 150);
    assert.equal(r.state, 'failed');
  }
  complete(env, { practice: true, key: 'ten' });
  assert.equal(h.crowns, undefined);
});

test('a saved stop restores the exact next opponent, time, health, hits and drinks, never a fight in progress', () => {
  const { account, chart, h } = setup();
  const run = newRun('ten', 3, true);
  for (let i = 0; i < 3; i++) {
    const leg = nextCourt(chart, h, run);
    const { crown, ...v } = leg;
    assert.ok(startCourt(chart, h, run, leg));
    Object.assign(h, v, { first: false, finished: true });
    run.flasks = 2;
    finishCourt(run, h, { result: 'clear', node: h.node, incoming: { court: { hits: 2 } }, seconds: 38.5 }, 37, 100);
  }
  const loaded = decode(JSON.stringify(account));
  const hero = loaded.heroes[0];
  const copy = resumeCrown(loaded.chart, hero);
  assert.deepEqual(copy, run);
  assert.notEqual(copy.splits[0], hero.crownStop.splits[0]);
  assert.equal(copy.hits, 6);
  assert.equal(copy.ms, 115500);
  assert.deepEqual(nextCourt(chart, hero, copy, 99), nextCourt(chart, h, run, 99));
  for (const change of [
    q => { q.finished = false; }, q => { q.length = 1; }, q => { q.crownStop.key = 'lamps'; },
    q => { q.sun = 'carry'; }, q => { q.tier++; }, q => { q.node = 'shelf.a'; },
    q => { q.crownStop.splits[0].ms = -1; }, q => { q.crownStop.splits[0].health = 1.1; },
    q => { q.crownStop.splits[2].flasks = 3; }, q => { q.crownStop.splits[1].node = 'shelf.secret'; },
  ]) {
    const bad = structuredClone(hero);
    change(bad);
    assert.equal(resumeCrown(loaded.chart, bad), null);
  }
  const again = structuredClone(hero);
  delete again.crownStop;
  assert.equal(resumeCrown(chart, again), null);
  delete loaded.chart.records['orchards.secret'];
  assert.equal(resumeCrown(loaded.chart, hero), null);
});

test('unknown routes, impossible achievements and invalid record times cannot enter a crew', () => {
  const a = newAccount(), h = a.heroes[0];
  assert.deepEqual(decode(JSON.stringify(a)), a);
  const best = { tier: 2, ms: 90000, wins: 1, dry: 1, untouched: 0 };
  assert.equal(validCrowns({ 'ten.relight': best }), true);
  for (const invalid of [null, true, [], { 'lamps.carry': best }, ...[{ tier: 0 }, { ms: -1 }, { dry: 3 },
    { wins: 0.5 }, { untouched: -1 }].map(q => ({ 'ten.carry': { ...best, ...q } }))]) {
    h.crowns = invalid;
    assert.throws(() => decode(JSON.stringify(a)));
  }
});
