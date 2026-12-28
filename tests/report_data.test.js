import test from 'node:test';
import assert from 'node:assert/strict';
import { startReport, reportData } from '../js/combat_report.js';
import { matchedRolls, pressureKits, pressureSummary, rollDirection, warningReader } from '../tools/pressure-playtest.mjs';
import { fresh } from '../js/saves.js';
import { parseReport, mergeReport, summary, groupAttempts, rematches, starTotals, FILE_LIMIT } from '../tools/report-data.mjs';

test('paired checks isolate frame rolls and restore the real generator even on failure', () => {
  const original = Math.random;
  const run = (n, extra) => matchedRolls('doves', n, next => {
    const first = Math.random();
    next();
    const second = Math.random();
    for (let i = 0; i < extra; i++) Math.random();
    next();
    return [first, second, Math.random()];
  });
  assert.deepEqual(run(1, 0), run(1, 19));
  assert.notDeepEqual(run(1, 0), run(2, 0));
  assert.equal(Math.random, original);
  assert.throws(() => matchedRolls('pascal', 1, () => { throw Error('stopped'); }));
  assert.equal(Math.random, original);
});

test('paired keystone checks use one control per sample, admit only known keys and keep ordinary pairs intact', () => {
  const all = pressureKits('plain', true);
  assert.equal(all.length, 13);
  assert.equal(all[0].kit, 'solo-none');
  assert.ok(all.every(row => row.policy === 'dodge'));
  assert.deepEqual(pressureKits('plain', ['cK', 'tK', 'cK']).map(x => x.kit), ['solo-none', 'solo-cK', 'solo-tK']);
  for (const bad of [[], ['none'], ['root'], ['toString'], [['tK']], 'cK']) {
    assert.throws(() => pressureKits('plain', bad));
  }
  assert.deepEqual(pressureKits('solo-bK2', false, true).map(x => x.policy), ['skills', 'dodge']);
  assert.deepEqual(pressureKits('plain').map(x => x.policy), ['sword', 'skills']);
  assert.throws(() => pressureKits('solo-b9'));
});

const build = '2026122701';
const single = (attempt, comparison = null) => JSON.stringify({ format: 'cirrus-report-v1', build, attempt, comparison });
const batch = (...attempts) => JSON.stringify({ format: 'cirrus-reports-v1', build, attempts });
function fight(result, duration = 12, loss = 20) {
  const h = Object.assign(fresh(), { first: false, node: 'shelf.b', boss: 'doves', isle: 'The Aviary',
    length: 0, sun: 'carry', lvl: 11 });
  const g = { s: h, threat: 0 }, boss = { kind: 'boss', max: 1000, hp: 1000 };
  startReport(g);
  const r = g.report;
  r.advance(3);
  r.advance(duration, 0, boss, h);
  boss.hp = 200;
  r.strike(h, boss, 800, false, { sw: 1 });
  if (loss) r.wound(h, boss, 'boss', 100, 90, loss, 90);
  if (result === 'clear') {
    r.beginPayout(false, h);
    r.tally({ set: 'storm' }, true);
    r.tally({ signature: 'doves' }, true);
    r.stop(result, h);
    r.finishPayout(h, [{}, { myth: 'grasp' }, {}, { set: 'vigil' }], 1.2);
  } else if (result !== 'live') r.stop(result, h);
  return reportData(r);
}

test('the viewer reads the actual report fields, including an earlier single export without boss timing', () => {
  const r = fight('clear'), early = fight('death');
  for (const key of ['attemptId', 'court', 'payout', 'tier', 'practice', 'prologue']) delete early[key];
  const [row, old] = parseReport(single(r, early));
  assert.equal(row.name, 'The Nine Doves');
  assert.equal(row.sample, 'Campaign');
  assert.equal(row.profile.level, 11);
  assert.equal(row.payout.items, 6);
  assert.equal(row.court.seconds, 12);
  assert.equal(row.seconds, 15);
  assert.equal(row.court.damage, 800);
  assert.equal(old.sample, 'Earlier reports');
  assert.equal(old.court, null);
  assert.equal(old.payout, null);
  assert.equal(old.fatal.telegraphed, true);
  const book = new Map();
  mergeReport(book, [row, old]);
  assert.deepEqual(mergeReport(book, parseReport(batch(r, early))), { added: 0, updated: 0, duplicates: 2 });
  assert.equal(book.size, 2);
});

test('keystone filters distinguish missing measurements from zero and split otherwise identical builds', () => {
  const a = fight('clear'), b = fight('death'), old = fight('clear');
  a.keystones = { bK: { paid: 2.1, damage: 555 }, cK: { hits: 6, finishing: 3, damage: 1 } };
  b.keystones = { cK: { hits: 2, finishing: 0, damage: 0 } };
  delete old.keystones;
  old.court.profile.stars = ['cK'];
  const [first, second, earlier] = parseReport(batch(a, b, old));
  assert.deepEqual(earlier.keystones, { cK: null });
  assert.deepEqual(starTotals([first, second, earlier, { ...second, result: 'left' }]), {
    cK: { attempts: 2, values: { hits: 8, finishing: 3, damage: 1 } },
    bK: { attempts: 1, values: { paid: 2.1, damage: 555 } },
  });
  assert.equal(groupAttempts([first, second]).length, 1);
  assert.equal(groupAttempts([first, second], true).length, 2);
});

test('report files accept only known measurements with numeric and consistent counters', () => {
  const r = fight('clear');
  for (const keystones of [
    [], 'wrong', { tK: { dodges: 3, last: 4, criticals: 0 } }, { pK: { heavy: 0.5, damage: 4 } },
    { eK: {} }, { eK2: { saved: -1, casts: 0 } }, { bK: { paid: '0', damage: 140 } },
    { hK: { softened: 0, braced: 1 } }, { cK: { hits: 1, finishing: 2, damage: 10 } },
  ]) assert.throws(() => parseReport(single({ ...r, keystones })), /Incomplete/);
  const [ok] = parseReport(single({ ...r, keystones: { constructor: 8, bK: { paid: 1, damage: 2, extra: 'skip' } } }));
  assert.deepEqual(ok.keystones, { bK: { paid: 1, damage: 2 } });
});

test('repeated batches keep the completed attempt regardless of which export arrived first', () => {
  const live = fight('live'), won = { ...fight('clear'), attemptId: live.attemptId };
  for (const files of [[live, won], [won, live]]) {
    const book = new Map();
    for (const r of files) mergeReport(book, parseReport(single(r)));
    assert.equal(book.size, 1);
    assert.equal([...book.values()][0].result, 'clear');
  }
});

test('a shared fall replaces the earlier defeat export and counts as one outcome', () => {
  const defeat = fight('death'), won = fight('clear');
  const shared = { ...won, attemptId: defeat.attemptId, fellOnClear: true,
    payout: { ...won.payout, revived: true } };
  for (const files of [[defeat, shared], [shared, defeat]]) {
    const book = new Map();
    for (const r of files) mergeReport(book, parseReport(single(r)));
    const rows = [...book.values()], s = summary(rows);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].fatal.damage, 90);
    assert.equal(rows[0].cost.attempts, 1);
    assert.equal(s.wins, 1);
    assert.equal(s.deaths, 1);
    assert.equal(s.ringDeaths, 1);
    assert.equal(s.resolved, 1);
    assert.equal(s.other, 0);
    assert.equal(s.lowest, null);
    assert.equal(summary([...rows, ...parseReport(single(fight('death')))]).lowest, 0.2);
  }
  assert.throws(() => parseReport(single({ ...defeat, fellOnClear: true })));
  assert.throws(() => parseReport(single({ ...shared, payout: { ...shared.payout, signature: 0, trophy: 1 } })));
});

test('withdrawals, unfinished fights, approach deaths and untimed results never distort court medians', () => {
  const approach = fight('death');
  delete approach.court;
  const rows = parseReport(batch(fight('clear', 10), fight('clear', 30, 0), fight('death', 100),
    fight('left', 1), fight('live', 11), approach));
  const s = summary(rows);
  assert.equal(s.resolved, 4);
  assert.equal(s.other, 2);
  assert.equal(s.completed, 23);
  assert.equal(s.fight, 20);
  assert.equal(s.taken, 10);
  assert.equal(s.falls, 1);
  assert.equal(s.lowest, 0.2);
  assert.equal(s.unhurt, 1);
  assert.equal(s.deaths, 2);
  assert.equal(groupAttempts(rows).length, 1);
  assert.equal(summary([]).fight, null);
});

test('rows separate game builds, starting conditions, Practice and invulnerability with an optional gear split', () => {
  const r = fight('clear');
  const rows = parseReport(batch(r, { ...r, practice: true }, { ...r, safe: true, practice: true }, { ...r, checkpoint: true },
    { ...r, length: 5 }, { ...r, threat: 2 }));
  const other = { ...rows[0], build: 'another' }, kit = { ...rows[0], profile: { ...rows[0].profile, name: 'Another' } };
  assert.equal(groupAttempts([...rows, other, kit]).length, 7);
  assert.equal(groupAttempts([...rows, other, kit], true).length, 8);
  assert.equal(rows[2].sample, 'Invulnerable Practice');
});

test('rematch totals use complete repeat wins, keeping the sun choice and trophy loss separate', () => {
  const r = fight('clear');
  const lost = { ...r, sun: 'relight', payout: { ...r.payout, signature: 0, revived: true } };
  const kept = { ...lost, payout: { ...lost.payout, trophy: 1, revived: false } };
  const rows = parseReport(batch(r, lost, kept, { ...r, payout: { ...r.payout, repeat: false } },
    { ...r, payout: { complete: false } }, fight('death')));
  const groups = rematches(rows);
  assert.deepEqual(groups.map(g => [g.mode, g.n, g.signature, g.trophy]),
    [['Carry', 1, 1, 0], ['Revived Relight', 1, 0, 0], ['Deathless Relight', 1, 0, 1]]);
  assert.equal(groups[0].otherSet, 1);
  assert.equal(groups[0].favoured, 1);
  assert.equal(groups[0].featured, 1);
});

test('a Descent repeat can be inspected without counting as a deathless Relight', () => {
  const r = { ...fight('clear'), node: 'lamps.descent', boss: 'lamp', sun: null, length: 3 };
  const rows = parseReport(single(r));
  assert.equal(summary(rows).wins, 1);
  assert.equal(rows[0].sun, 'No sun');
  assert.deepEqual(rematches(rows), []);
  assert.throws(() => parseReport(single({ ...r, node: 'lamps.ruler' })));
  assert.throws(() => parseReport(single({ ...r, boss: 'doves' })));
});

test('save files, invalid outcomes, impossible totals and oversized or partly damaged imports are rejected', () => {
  const r = fight('clear');
  const book = new Map();
  for (const file of ['{', JSON.stringify({ v: 2, heroes: [fresh()] }), ' '.repeat(FILE_LIMIT + 1),
    batch(), batch(...Array(7).fill(r)), batch(r, {}), single({ ...r, result: '__proto__' }),
    single({ ...r, boss: '../menu' }), single({ ...r, damage: -1 }),
    single({ ...r, court: { ...r.court, seconds: 400 } }),
    single({ ...r, payout: { ...r.payout, favoured: 3 } })]) {
    assert.throws(() => mergeReport(book, parseReport(file)));
  }
  assert.equal(book.size, 0);
});

test('revival costs include previous attempts after the visible history rolls over and reset on departure', () => {
  const h = Object.assign(fresh(), { first: false, node: 'shelf.b', boss: 'doves', isle: 'The Aviary',
    length: 0, sun: 'carry', lvl: 11 });
  const g = { s: h, threat: 0 };
  startReport(g);
  for (let i = 0; i < 10; i++) {
    g.report.advance(9);
    g.report.stop('death', h);
    startReport(g, null, true);
  }
  const r = g.report;
  r.advance(16);
  r.beginPayout(false, h);
  r.stop('clear', h);
  r.finishPayout(h, [{ signature: 'doves' }], 1);
  const win = reportData(r);
  assert.deepEqual(win.retries, { deaths: 10, seconds: 90 });
  const [group] = rematches(parseReport(single(win)));
  assert.equal(group.timed, 1);
  assert.equal(group.seconds, 106);
  assert.equal(group.attempts, 11);
  assert.equal(group.signature, 1);
  assert.equal(rematches(parseReport(single({ ...win, retries: null })))[0].timed, 0);
  startReport(g);
  assert.deepEqual(g.report.retries, { deaths: 0, seconds: 0 });
  h.trophyLost = true;
  startReport(g);
  assert.equal(g.report.retries, null);
});

test('scripted checks cannot be mistaken for ordinary player attempts, even with matching conditions', () => {
  const attempt = { ...fight('clear'), practice: true };
  const rows = parseReport(batch(attempt, { ...attempt, scripted: 'sword' }, { ...attempt, scripted: 'skills' }));
  assert.deepEqual(rows.map(r => r.sample), ['Practice', 'Scripted Practice', 'Scripted Practice']);
  assert.equal(groupAttempts(rows).length, 3);
  assert.equal(parseReport(single({ ...attempt, scripted: 'dodge' }))[0].sample, 'Scripted Practice');
  assert.throws(() => parseReport(single({ ...attempt, scripted: 'unknown' })));
});

test('missed warnings vary by encounter and sample and use an independent repeatable sequence', () => {
  const attempts = (boss, sample, missChance = 0.3) => {
    const reader = warningReader(boss, sample, missChance);
    const seq = Array.from({ length: 50 }, () => reader.skip());
    assert.equal(reader.missed, seq.filter(Boolean).length);
    return seq;
  };
  assert.deepEqual(attempts('widow', 4), attempts('widow', 4));
  assert.notDeepEqual(attempts('widow', 4), attempts('widow', 5));
  assert.notDeepEqual(attempts('widow', 4), attempts('pascal', 4));
  assert.ok(!attempts('doves', 2, 0).some(Boolean));
  assert.ok(attempts('doves', 2, 1).every(Boolean));
  const row = { policy: 'dodge', result: 'clear', seconds: 25, ripostes: 2, drinks: 1 };
  const groups = pressureSummary([row, { ...row, missChance: 0.3, missed: 3 }, { ...row, missChance: 0.3, missed: 2 }]);
  assert.equal(groups.length, 2);
  assert.equal(groups[1].missed, 2.5);
});

test('pressure comparisons separate outfits and tiers and keep old plain runs comparable', () => {
  const row = { policy: 'skills', result: 'death', seconds: 20, lowest: 0.5, drinks: 2, wounds: 2 };
  const groups = pressureSummary([row, { ...row, kit: 'plain', tier: 1, wounds: 4 },
    { ...row, kit: 'thread' }, { ...row, kit: 'thread', tier: 8 }, { ...row, kit: 'toll', tier: 8 }]);
  assert.deepEqual(groups.map(g => [g.kit ?? 'plain', g.tier ?? 1, g.runs, g.wounds]), [
    ['plain', 1, 2, 3], ['thread', 1, 1, 2], ['thread', 8, 1, 2], ['toll', 8, 1, 2],
  ]);
});

test('pressure comparisons separate forge levels and react to marks near impact only', () => {
  const row = { policy: 'dodge', result: 'death', seconds: 20, lowest: 0.5, drinks: 3, ripostes: 2 };
  const groups = pressureSummary([row, { ...row, ripostes: 6 }, { ...row, weapon: 3, armour: 2 }]);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].ripostes, 4);
  assert.equal(groups[1].weapon, 3);
  const origin = { x: 0, z: 0 }, hero = { x: 0, z: 3 };
  const mark = { t: 0.6, dur: 1, mesh: { position: origin, rotation: { y: 0 } } };
  const line = { len: 5, w: 2 };
  assert.equal(rollDirection(hero, origin, mark, 'line', line), undefined);
  mark.t = 0.89;
  assert.equal(rollDirection(hero, origin, mark, 'line', line), Math.PI / 2);
  assert.equal(rollDirection(hero, origin, mark, 'circle', { r: 6, inner: 4 }), undefined);
  assert.equal(rollDirection(hero, origin, mark, 'circle', { r: 5 }), Math.PI);
  mark.mesh.rotation.y = Math.PI / 2;
  assert.equal(rollDirection(hero, origin, mark, 'cone', { r: 5, half: 1 }), undefined);
  assert.equal(rollDirection(hero, origin, mark, 'line', line), undefined);
});

test('the no-dodge baseline reports time limits separately from clears and defeats', () => {
  const a = { level: 11, policy: 'sword', boss: 'doves', steer: 'target', firstWound: 3, drinks: 0, result: 'death', seconds: 12, lowest: 0.4 };
  const rows = [a, { ...a, seconds: 22, lowest: 0.7 }, { ...a, result: 'timeout', firstWound: null, seconds: 120 },
    { ...a, result: 'clear', seconds: 28, lowest: 0 }, { ...a, policy: 'skills', seconds: 9 },
    { ...a, boss: 'guest' }, { ...a, level: 5 }];
  const groups = pressureSummary(rows);
  assert.equal(groups.length, 4);
  assert.deepEqual(groups[0], { boss: 'doves', policy: 'sword', level: 11, steer: 'target', cuts: null, runs: 4, clears: 1, deaths: 2,
    timeouts: 1, clearSeconds: 28, deathSeconds: 17, bossPercentAtDefeat: 55, firstLossSeconds: 3, drinks: 0 });
  assert.equal(groups[1].clearSeconds, null);
  assert.deepEqual(pressureSummary([]), []);
  const w = { ...a, boss: 'widow', cuts: 18 };
  const sections = pressureSummary([w, { ...w, cuts: 22 }, { ...w, steer: 'body' }, { ...w, steer: 'neutral' }]);
  assert.deepEqual(sections.map(r => [r.steer, r.cuts]), [['target', 20], ['body', 18], ['neutral', 18]]);
});
