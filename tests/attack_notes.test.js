import test from 'node:test';
import assert from 'node:assert/strict';
import { attackNote } from '../js/attack_notes.js';
import { reportData, startReport } from '../js/combat_report.js';
import { fresh } from '../js/saves.js';

test('the Tide identifies all three attackers and preserves a counter after they are gone', () => {
  const g = { s: fresh(), threat: 0, node: { name: 'The Tide' } };
  startReport(g);
  for (const [kind, move] of [['hound', 'pounce'], ['pilgrim', 'pilgrim'], ['fledge', 'fledge']]) {
    g.report.wound(g.s, { kind }, 'tide', 10, 8, 100, 100, move);
    const hit = reportData(g.report).recent.at(-1);
    assert.equal(hit.kind, kind);
    assert.equal(hit.attack, attackNote(null, hit).name);
    assert.ok(attackNote(null, hit).hint);
  }
});

test('the move travels with a hit instead of following a later pose', () => {
  const g = { s: fresh(), threat: 0, node: { name: 'The Nine Doves' } };
  g.s.boss = 'doves';
  startReport(g);
  const projectile = { kind: 'boss', projectile: true, move: 'pass' };
  g.report.wound(g.s, projectile, 'boss', 40, 30, 100, 100, projectile.move);
  projectile.move = 'dive';
  g.report.wound(g.s, null, 'boss', 110, 80, 70, 100, 'wire');
  g.report.stop('death', g.s);
  const data = reportData(g.report);
  assert.deepEqual(data.recent.map(w => w.attack), ['Crown volley', 'Thorn wire']);
  assert.equal(data.incoming.boss.hits, 2);
  assert.equal(data.taken, 100);
  assert.equal(data.recent[1].damage, 80);
  assert.equal(data.recent[1].after, 0);
  assert.equal(g.report.recent[0].attack, undefined);
});

test('opposite counters, copied skills and shared move names resolve on the right court', () => {
  const note = (boss, move) => attackNote(boss, { id: 'boss', move });
  assert.match(note('parasol', 'shade').hint, /inside/);
  assert.match(note('parasol', 'snap').hint, /Leave/);
  assert.match(note('pascal', 'steps').hint, /sideways/);
  assert.match(note('aurelienne', 'pray').hint, /halo/);
  assert.match(note('aurelienne', 'beam').hint, /Circle/);
  assert.match(note('guest', 'echo-fissure').name, /Earthsplitter/);
  assert.match(note('doves', 'flock').hint, /birds/);
  assert.match(note('widow', 'drop').hint, /cut/);
  assert.match(note('pippin', 'pray').hint, /thorns/);
  assert.match(note('gleaner', 'return').hint, /blade/);
  assert.match(note('banquet', 'column').hint, /blue gap/);
  assert.match(note('stag', 'return').hint, /spiral/);
  assert.equal(note('guest', 'echo-toString'), undefined);
  assert.equal(note('unknown', 'steps'), undefined);
  assert.equal(note('stag', undefined), undefined);
});

test('a guard or trap on an approach does not get the destination boss’s advice', () => {
  const g = { s: fresh(), node: { name: 'Fountain Court' }, threat: 1 };
  g.s.boss = 'pascal';
  startReport(g);
  g.report.wound(g.s, { kind: 'usher' }, 'enemy', 41, 22, 110, 110, 'bow');
  g.report.wound(g.s, {}, 'enemy', 41, 23, 88, 110, 'jet');
  const data = reportData(g.report);
  assert.equal(data.recent[0].kind, 'usher');
  assert.equal(data.recent[0].attack, 'Staff sweep');
  assert.equal(data.recent[1].attack, 'Fountain jet');
  assert.equal(data.recent[1].kind, undefined);
});
