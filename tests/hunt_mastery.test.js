import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { foe, range } from './bow_range.js';
import { HUNT } from '../js/hunting_skills.js';
import { HUNT_CROWNS } from '../js/outer_powers.js';
import { suggestedRoute } from '../js/star_guides.js';
import { skillCooldown, skillCost, skillPreview, roarTime } from '../js/skill_rules.js';
import { sourceName, startReport } from '../js/combat_report.js';
import { selectClass, starPath, statsOf } from '../js/data.js';

afterEach(() => selectClass());
const tip = { x: 0, z: 10 };
const approx = (a, b) => assert.ok(Math.abs(a - b) < .000001, a + ' != ' + b);
function train(deck, path, cost) {
  deck.s.huntPath = path;
  deck.s.talents = Object.fromEntries(['root', ...suggestedRoute(path).slice(0, cost)].map(k => [k, 1]));
  deck.q.syncPath();
}
function crown(arm, ...targets) {
  const r = range(...targets);
  const route = starPath(r.s.talents, arm + 'C', true);
  assert.ok(route.length <= 14 && route.length > 8);
  for (const k of route) r.s.talents[k] = 1;
  r.g.st = statsOf(r.s.gear, r.s.talents, 40);
  const id = Object.keys(HUNT_CROWNS[arm].st)[0];
  assert.equal(r.g.st[id], 1);
  assert.equal(sourceName(id), HUNT_CROWNS[arm].name);
  return r;
}
function third({p, q}, perfect = true) {
  p.combo = 2;
  p.comboT = 1;
  q.start('attack', 1, false);
  Object.assign(p.act, { gleam: perfect, pw: 1, fired: true });
  q.fire(p.act);
}

test('Gaoler banks at most one link per pin and spends them once on a delayed lockdown', () => {
  const deck = range(foe(0, 2), foe(0, 3));
  const { q, p, hits, tick, fire } = deck;
  train(deck, 'gaoler', 18);
  startReport(deck.g, 'Practice');
  q.plant(tip); q.plant(tip); q.plant(tip);
  p.z = -.8;
  tick(.1);
  assert.equal(q.mastery.links, 3);
  assert.equal(hits.filter(h => h.credit === 'links').length, 6);
  train(deck, 'gaoler', 32);
  const log = [];
  q.mastery.buffs(log);
  assert.equal(log[0].n, 3);
  fire('recall');
  assert.equal(p.um, 88);
  assert.equal(q.mastery.links, 0);
  tick(.49);
  assert.ok(!hits.some(h => h.credit === 'lockdown'));
  tick(.03); tick(1);
  assert.equal(hits.filter(h => h.credit === 'lockdown' && h.stun).length, 2);
  assert.equal(q.mastery.slam, null);
  assert.deepEqual(deck.g.report.paths.gaoler, { setup: 3, payoff: 1, final: 1, rank: 5 });
});

test('Gaoler guard and Sentence cannot be borrowed by a pending Recall after a swap', () => {
  const e = { ...foe(0, 5), kind: 'boss' };
  const deck = range(e);
  train(deck, 'marksman', 32);
  for (let i = 0; i < 3; i++) deck.q.plant(tip);
  deck.fire('recall');
  train(deck, 'gaoler', 32);
  deck.tick();
  assert.ok(!deck.hits.some(h => h.credit === 'sentence'));
  assert.deepEqual(deck.hits.map(h => h.guard), [1.8, 1.8, 1.8]);
});

test('White Hart is single use and only a perfectly marked target emits the two crossing shots', () => {
  for (const perfect of [true, false]) {
    const e = foe(0, 8), deck = range(e);
    train(deck, 'marksman', 18);
    startReport(deck.g, 'Practice');
    third(deck, perfect); deck.tick(.55);
    assert.equal(deck.q.mastery.mark.foe, e);
    train(deck, 'marksman', 32);
    assert.equal(deck.q.mastery.mark.foe, e);
    deck.q.plant(tip);
    deck.fire('recall'); deck.tick(.45); deck.tick(.7);
    assert.equal(deck.hits.filter(h => h.credit === 'whitehart').length, 1);
    assert.equal(deck.hits.filter(h => h.credit === 'scissors').length, perfect ? 2 : 0);
    assert.equal(deck.q.mastery.mark, null);
    const row = deck.g.report.paths.marksman;
    assert.equal(row.setup, 1);
    assert.equal(row.payoff, 1);
    assert.equal(row.final, perfect ? 1 : 0);
  }
});

test('expired marks, downgraded ranks and flights belonging to another discipline never pay out', () => {
  for (const kind of ['expired','downgrade','switch','dead']) {
    const e = foe(0, 8), deck = range(e);
    train(deck, 'marksman', 32);
    third(deck);
    if (kind === 'switch') { train(deck, 'gaoler', 32); train(deck, 'marksman', 32); }
    deck.tick(.5);
    if (kind === 'expired') deck.tick(5);
    if (kind === 'downgrade') train(deck, 'marksman', 18);
    if (kind === 'dead') { e.dead = true; deck.tick(.1); }
    assert.ok(!deck.q.mastery.mark, kind);
    deck.fire('recall'); deck.tick(.5);
    assert.ok(!deck.hits.some(h => h.credit === 'whitehart'), kind);
  }
});

test('Migration consumes three plumes, adds one flock from the nest, never banks its own hits', () => {
  const deck = range(foe(0, 8), foe(2, 7), foe(-1, 7));
  const { q, tick, fire } = deck;
  train(deck, 'falconer', 32);
  startReport(deck.g, 'Practice');
  fire('volley', 'lostfalcon'); tick(2);
  assert.equal(q.mastery.plumes, 3);
  const a = fire('phantom');
  q.move(a, 1);
  assert.equal(q.mastery.plumes, 0);
  assert.equal(q.mastery.nest.x, a.origin.x);
  assert.equal(q.flights.filter(f => f.hitInfo?.credit === 'glove').length, 3);
  tick(1);
  assert.equal(q.mastery.plumes, 0);
  fire('recall');
  assert.equal(q.flights.filter(f => f.hitInfo?.credit === 'migration').length, 3);
  assert.equal(q.flights.filter(f => f.hitInfo?.credit === 'hawks').length, 3);
  assert.ok(!q.mastery.nest);
  assert.equal(deck.g.report.paths.falconer.final, 1);
  assert.equal(deck.g.report.paths.falconer.payoff, 3);
  q.clear();
  assert.equal(q.mastery.plumes, 0);
  assert.ok(!q.mastery.nest);
});

test('One in the Heart counts ordinary pins, never royal or ghost returns', () => {
  for (const n of [1, 2, 3]) {
    const { g, q, fire } = crown('c');
    const reading = skillPreview(g.st, 'fissure');
    const base = skillPreview({ ...g.st, loneArrow: 0 }, 'fissure');
    approx(reading.hit, base.hit * 2);
    approx(reading.many, base.hit * .75);
    for (let i = 0; i < n; i++) q.plant(tip);
    q.plant(tip, 'royal'); q.plant(tip, 'ghost');
    fire('recall');
    assert.equal(q.flights.length, n + 2);
    for (const f of q.flights) approx(f.mult, f.royal ? .95 : HUNT.fissure.mult * (f.ghost ? 1 : n === 1 ? 2 : .75));
  }
});

test('Split Sky adds the real price to all volley forms and crosses the aim without planting', () => {
  for (const mod of ['', 'flock', 'lostfalcon', 'dragnet']) {
    const { g, q, hits, fire, tick } = crown('t', foe(0, 8));
    approx(skillCost(g.st, 'whirl') - skillCost({ ...g.st, splitSky: 0 }, 'whirl'), 8);
    fire('volley', mod); tick(1.5);
    assert.equal(q.count, 3);
    assert.equal(hits.filter(h => h.credit === 'splitSky').length, 2);
  }
});

test('Turnstile halves the wire span and doubles both actual and displayed hits', () => {
  const { g, q, fire, hits, tick } = crown('b', foe(0, 8), foe(3, 8));
  const a = fire('snare', 'bells');
  const normal = q.wireEnds(a.aim, 'bells', false);
  approx(Math.abs(q.wire.b.x - q.wire.a.x), Math.abs(normal[0].x - normal[1].x) * .5);
  tick(.3); fire('recall');
  const strikes = hits.filter(h => h.src === 'chain');
  assert.equal(strikes.length, 2);
  approx(strikes[0].mult, HUNT.chain.mult * 2);
  approx(strikes[1].mult, strikes[0].mult * .65);
  approx(skillPreview(g.st, 'chain').hit, 2 * skillPreview({ ...g.st, turnstile: 0 }, 'chain').hit);
});

test('Golden Hour shortens Focus and adds a spectral shot only during a paid Focus', () => {
  const { g, p, hits, tick, fire } = crown('w', foe(0, 8));
  p.roar = 8;
  fire('attack'); tick(.8);
  assert.ok(!hits.some(h => h.credit === 'goldenHour'));
  fire('deadeye'); tick(.8);
  approx(p.roar, roarTime({ ...g.st, goldenHour: 0 }) * .75);
  fire('attack'); tick(.8);
  p.roar = 0; fire('attack'); tick(.8);
  assert.equal(hits.filter(h => h.credit === 'goldenHour').length, 1);
});

test('Parting Shot uses the landing point, leaves pins intact and pays the longer cooldown', () => {
  const { g, q, fire } = crown('d');
  q.plant(tip); q.plant(tip); q.plant(tip, 'ghost');
  const a = fire('phantom');
  q.move(a, 1); q.move(a, 1);
  assert.equal(q.count, 4);
  const lines = q.flights.filter(f => f.hitInfo?.credit === 'lastFlight');
  assert.equal(lines.length, 3);
  for (const shot of lines) assert.deepEqual(shot.to, { x: g.p.x, z: g.p.z });
  approx(skillCooldown(g.st, 'leap'), skillCooldown({ ...g.st, lastFlight: 0 }, 'leap') * 1.3);
});

test('King’s Toll keeps its delayed strike even when the first royal pins are recalled', () => {
  for (const mod of ['', 'coronet', 'command', 'greathunt', 'maiden']) {
    const { g, hits, fire, tick } = crown('e', foe(0, 8), foe(3.9, 8));
    approx(skillCooldown(g.st, 'night'), skillCooldown({ ...g.st, kingsToll: 0 }, 'night') * 1.25);
    fire('royal', mod); tick(.8); fire('recall');
    assert.ok(!hits.some(h => h.credit === 'kingsToll'));
    tick(1.1); tick(1.1);
    assert.equal(hits.filter(h => h.credit === 'kingsToll').length, 1, mod);
  }
});
