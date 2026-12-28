import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../js/saves.js';
import { reportsOf, reportData, startReport } from '../js/combat_report.js';
import { TALENTS, starPath } from '../js/stars.js';
import { keystones, starRows } from '../js/star_record.js';
import { recentSuggestions, suggestStars } from '../js/star_suggestions.js';
import { starResults } from '../js/star_results.js';

function scene() {
  const h = fresh();
  h.lvl = h.pts = 25;
  const g = { s: h, threat: 0, node: { name: 'The Shelf' } };
  startReport(g);
  const r = g.report, s = { life: 100 }, p = { hp: 75, roar: 0 };
  const hit = (o = {}, foe = { hp: 100 }, low = false) => r.strike(h, foe, 10, false, o, s, p, low);
  return { g, h, r, p, s, log: r.starLog, hit, keys: () => suggestStars(h, r).map(p => p.k) };
}

test('unowned triggers never become measured uses or appear in exports', () => {
  const { h, r, log, hit, keys } = scene();
  hit({ src: 'chain' }, { hp: 1, bleed: 0.5 });
  log.paid(0, 0, 11);
  log.drink(null, 7);
  assert.deepEqual(keys(), ['bK2', 'eK2', 'wK2']);
  assert.deepEqual(starRows(r), {});
  assert.deepEqual(reportData(r).keystones, {});
  assert.ok(!JSON.stringify(reportData(r)).includes('nightSpend'));
  const before = structuredClone(h);
  const picks = suggestStars(h, r);
  const html = starResults(r, null, 'Latest', '', picks, true);
  for (const { k, cost } of picks) {
    assert.ok(html.includes(TALENTS[k].text));
    assert.ok(html.includes('data-star-idea="' + k + '"'));
    assert.equal(cost, starPath(h.talents, k).length);
  }
  assert.doesNotMatch(starResults(r, null, '', '', picks), /data-star-idea/);
  assert.deepEqual(h, before);
});

test('only a surviving bleeding hook target, full flask room and real payments qualify', () => {
  const { h, log, hit, keys } = scene();
  hit({ src: 'chain' }, { hp: 0, bleed: 2 });
  hit({ src: 'chain' }, { hp: 1, bleed: 0.49 });
  hit({ src: 'chain', proc: 1 }, { hp: 20, bleed: 1 });
  log.paid(0, 0, 9.99);
  log.drink(null, 7.01);
  assert.deepEqual(keys(), []);
  hit({ src: 'chain' }, { hp: 3, bleed: 1 });
  log.paid(0, 0, 1);
  assert.ok(keys().includes('bK2') && keys().includes('eK2'));
  h.lvl = 1;
  assert.ok(!keys().includes('bK2') && !keys().includes('eK2'));
});

test('offer no more than three, skipping worn, opening and mid-fight choices', () => {
  const { h, r, hit, log, keys } = scene();
  hit({ src: 'chain' }, { hp: 10, bleed: 1 });
  r.dodges = 5; r.perfects = 4;
  log.paid(0, 0, 18);
  log.drink(null, 3);
  r.slams = 2;
  hit({ sw: 1.75 }); hit({ sw: 1.75 });
  assert.deepEqual(keys(), ['bK2', 'dK2', 'eK2']);
  h.talents.bK2 = 1;
  r.profile.stars.push('dK2');
  log.wear({ eK2: 1 });
  assert.deepEqual(keys(), ['pK', 'wK2']);
});

test('all twelve ideas have distinct evidence, with no risk suggestion from invulnerable practice', () => {
  const scenarios = {
    bK2: q => q.hit({ src: 'chain' }, { hp: 2, bleed: 3 }),
    dK2: q => { q.r.perfects = q.r.dodges = 3; },
    tK: q => { q.r.dodges = 4; },
    wK2: q => q.log.drink(null, 0),
    eK2: q => q.log.paid(0, 0, 25),
    pK: q => { q.r.slams = 2; q.hit({ sw: 1.75 }); q.hit({ sw: 1.75 }); },
    eK: q => { q.p.hp = 55; for (let i = 0; i < 4; i++) q.hit(); },
    bK: q => { for (let i = 0; i < 4; i++) q.hit({ src: 'whirl' }); },
    wK: q => { q.p.roar = 3; for (let i = 0; i < 4; i++) q.hit(); },
    cK: q => { for (let i = 0; i < 4; i++) q.hit({}, undefined, i === 0); },
    hK: q => { for (let i = 0; i < 2; i++) q.log.wound(q.s, q.p, {}, 15, false); },
    dK: q => { q.r.court = { seconds: 10, taken: 0 }; q.r.bossDamage = 200; q.r.result = 'clear'; },
  };
  assert.deepEqual(Object.keys(scenarios).sort(), [...keystones].sort());
  for (const [k, run] of Object.entries(scenarios)) {
    const q = scene();
    run(q);
    assert.deepEqual(q.keys(), [k]);
  }
  const q = scene();
  scenarios.dK(q);
  q.r.safe = true;
  assert.deepEqual(q.keys(), []);
  q.log.wound(q.s, q.p, {}, 150, true);
  q.log.wound(q.s, q.p, {}, 0, false);
  assert.equal(q.log.observed.ordinary, 0);
});

test('the star guide uses the last completed fight for this hero, even after sailing or opening a new menu', () => {
  const { g, h, r, hit } = scene();
  hit({ src: 'chain' }, { hp: 5, bleed: 1 });
  const recent = () => recentSuggestions(h, reportsOf(h)).map(q => q.k);
  assert.deepEqual(recent(), []);
  r.stop('clear', h);
  startReport(g);
  g.report.stop('left', h);
  startReport(g);
  assert.deepEqual(recent(), ['bK2']);
  assert.deepEqual(recentSuggestions(fresh(), []), []);
  g.report.strike(h, { hp: 8 }, 3, false, { sw: 1 });
  g.report.stop('death', h);
  assert.deepEqual(recent(), []);
});
