import test from 'node:test';
import assert from 'node:assert/strict';
import { TALENTS } from '../js/stars.js';
import { fresh } from '../js/saves.js';
import { perfectStars } from '../js/star_combat.js';
import { reportData, startReport, reportsOf } from '../js/combat_report.js';
import { keystones, StarRecord, starRows } from '../js/star_record.js';
import { lastStarResult, starResults } from '../js/star_results.js';

function begin(...keys) {
  const g = { s: fresh(), threat: 0, node: { name: 'The Shelf' } };
  for (const key of keys) g.s.talents[key] = 1;
  startReport(g);
  return g;
}

test('a row exists for every charted keystone even if never triggered', () => {
  const all = Object.keys(TALENTS).filter(k => TALENTS[k].key);
  assert.deepEqual(keystones, all);
  const g = begin(...all), r = g.report;
  assert.deepEqual(Object.keys(reportData(r).keystones), all);
  const html = starResults(r);
  for (const k of all) {
    assert.ok(html.includes(TALENTS[k].name));
    assert.equal(lastStarResult(reportsOf(g.s), k), '');
  }
  assert.doesNotMatch(html, /undefined|NaN|Infinity/);
  r.stop('left', g.s);
  for (const k of all) assert.ok(lastStarResult(reportsOf(g.s), k).includes('Last used'));
  assert.deepEqual(starRows(begin().report), {});
});

test('overlap measures damage that landed once per applicable keystone and ignores overkill and props', () => {
  const { s: h, report: r } = begin('cK', 'pK', 'bK', 'wK', 'eK', 'dK');
  const s = { headsman: 1, perfect: 1, blood: 1, darling: 1, eclipse: 1, naked: 1, life: 100 };
  const p = { hp: 60, roar: 0 };
  r.strike(h, { hp: 7 }, 90, false, { src: 'chain' }, s, p, false);
  p.hp--;
  p.roar++;
  r.strike(h, { hp: -100 }, 147, true, { motion: true, sw: 1.75 }, s, p, true);
  r.strike(h, { hp: 100, snap() {} }, 250, true, { sw: 1.75 }, s, p, true);
  r.strike(h, { hp: 100 }, 0, false, { sw: 1.75 }, s, p, true);
  // Chain damage that cashed in a bleed arrives later as a separate dot.
  r.strike(h, { hp: 0 }, 35, false, { credit: 'severance', dot: 1 }, s, p, true);
  r.strike(h, { hp: 0 }, 22, false, 'borrowed');
  const m = starRows(r);
  assert.deepEqual(m.cK, { hits: 3, finishing: 2, damage: 82 });
  assert.deepEqual(m.wK, { loud: 82, quiet: 90, extended: 0 });
  assert.deepEqual(m.eK, { damage: 82, boosted: 2, softened: 0 });
  assert.equal(m.tK.criticals, 1);
  assert.deepEqual(m.pK, { heavy: 1, damage: 47 });
  assert.equal(m.dK.damage, 172);
  assert.equal(m.bK.damage, 90);
  assert.deepEqual(m.bK2, { bleeds: 1, damage: 35 });
  assert.equal(r.damage, 194);
});

test('heavy hits bypass ordinary reductions and warded hits cannot push the player', () => {
  const log = new StarRecord(), saved = { eclipse: 1, immovable: 1, naked: 1, life: 100 };
  const p = { hp: 90 };
  log.wound(saved, p, { x: 1 }, 0, false);
  p.hp = 48;
  log.wound(saved, p, { x: 2 }, 14, false);
  p.act = { id: 'leap' };
  log.wound(saved, p, { x: 1 }, 5, false);
  log.wound(saved, p, { x: 1 }, 400, true);
  assert.deepEqual(log.hK, { softened: 3, braced: 1 });
  assert.equal(log.eK.softened, 2);
  assert.equal(log.dK.lost, 67);
});

test('perfect refunds count only the remaining partial cooldown and the missing leap charge', () => {
  const log = new StarRecord();
  const p = { dodges: 0, cds: { night: 0.4, roar: 6, leap: 0 }, leaps: 1, leapT: 5.75, roar: 0 };
  for (let i = 0; i < 2; i++) {
    const before = p.dodges, saved = perfectStars({ thread: true }, p, 6);
    log.refund(p.dodges - before, saved);
  }
  assert.equal(log.dK2.charges, 1);
  assert.ok(Math.abs(log.dK2.saved - 2.65) < 1e-9);
  assert.equal(p.cds.roar, 4);
  assert.equal(p.cds.night, 0);
  assert.equal(p.leaps, 2);
  assert.equal(p.leapT, 0);
});

test('changing builds cannot rewrite earlier results or add to a stopped report', () => {
  const g = begin('cK', 'tK'), h = g.s, r = g.report;
  r.engage(h);
  r.starLog.roll(2);
  r.starLog.roll(1);
  h.talents = { root: 1, wK2: 1, bK: 1, eK2: 1 };
  r.starLog.wear(h.talents);
  r.starLog.drink(0);
  r.starLog.drink(2.3);
  r.starLog.paid(45.4, 1.25);
  const copy = reportData(r);
  r.starLog.paid(5, 0.01);
  assert.equal(copy.keystones.bK.paid, 45.4);
  r.stop('death', h);
  assert.equal(r.starLog, null);
  assert.equal(starRows(r).bK.paid, 50.4);
  assert.deepEqual(starRows(r).tK, { dodges: 2, last: 1, criticals: 0 });
  assert.equal(starRows(r).wK2.drinks, 2);
  assert.equal(starRows(r).wK2.granted, 2.3);
  startReport(g);
  assert.ok(lastStarResult(reportsOf(h), 'tK').includes('1 / 2'));
  const html = starResults(g.report, r);
  assert.ok(html.includes('Perpetual Motion') && html.includes('1 / 2'));
  assert.doesNotMatch(html, /undefined|NaN|Infinity/);
  assert.equal('keystones' in h, false);
});
