import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../js/saves.js';
import { PATHS, jobForPath, pickPath } from '../js/paths.js';
import { startReport, reportData } from '../js/combat_report.js';
import { nextCue, practiceHint } from '../js/path_coach.js';
import { logPath, measures, pathResults } from '../js/path_record.js';
import { suggestedRoute } from '../js/star_guides.js';

function visit(id, stars = 8) {
  const s = fresh(jobForPath(id));
  pickPath(s, id);
  s.talents = Object.fromEntries(['root', ...suggestedRoute(id).slice(0, stars)].map(k => [k, 1]));
  const g = {
    s, time: 1, threat: 0, dev: true, practice: { kit: id }, node: { name: 'The Chain Yard' },
    p: { x: 0, z: 0, dodges: 2, arena: { cuts: new Map(), shades: [] } },
    quiver: { pins: [] }, bell: { count: 0, vow: {} }, can: key => g.locked?.includes(key) ? 'Locked' : '',
  };
  startReport(g);
  return g;
}
const cue = g => nextCue(g)?.say[0];

test('the practice lesson follows the active path, retires and starts over only on a new attempt', () => {
  for (const group of Object.values(PATHS)) for (const id of Object.keys(group)) {
    const g = visit(id);
    assert.equal(practiceHint(g, .1, false), null);
    const tip = practiceHint(g, .1, true);
    assert.ok(tip.mentor && tip.say.every(Boolean));
    practiceHint(g, 18, true);
    assert.equal(practiceHint(g, .1, true), null);
    logPath(g, id, 'payoff');
    assert.notEqual(practiceHint(g, .1, false), tip);
    assert.ok(practiceHint(g, .1, true)?.mentor);
    assert.equal(practiceHint(g, 2, true), null);
    logPath(g, id, 'payoff');
    assert.equal(practiceHint(g, .1, true), null);
    g.report.stop('clear', g.s);
    assert.equal(practiceHint(g, .1, true), null);
    startReport(g);
    assert.equal(practiceHint(g, .1, true), tip);
    g.practice.kit = 'rare';
    assert.equal(practiceHint(g, .1, true), null);
    delete g.practice;
    assert.equal(practiceHint(g, .1, true), null);
  }
});

test('a Gladiator gets actionable cues for a live seal, two cuts on a living foe and surviving shades', () => {
  const g = visit('castellan'), { arena } = g.p;
  g.locked = ['fissure'];
  assert.equal(nextCue(g), null);
  Object.assign(arena, { seals: 1, until: 2 });
  assert.match(cue(g), /spend your seal/);
  g.time = 2;
  assert.equal(nextCue(g), null);
  pickPath(g.s, 'bloodletter');
  const foe = {};
  arena.cuts.set(foe, { n: 2, until: 3 });
  assert.equal(nextCue(g).on, '.t-whirl');
  g.locked = ['whirl'];
  assert.equal(nextCue(g).on, '.t-chain');
  foe.dead = true;
  assert.equal(nextCue(g).on, '.t-attack');
  pickPath(g.s, 'revenant');
  arena.shades.push({ until: 4 });
  assert.match(cue(g), /Swing back/);
  g.time = 4;
  assert.equal(nextCue(g).on, '.t-dodge');
  g.p.dodges = 0;
  assert.equal(nextCue(g), null);
});

test('a Huntsman can learn to make a taut chain, hold seven metres or call a falcon', () => {
  const g = visit('gaoler');
  g.quiver.pins.push({ type: 'royal' });
  assert.match(cue(g), /plant/);
  const pin = { type: 'normal' };
  g.quiver.pins.push(pin);
  assert.match(cue(g), /tightens/);
  pin.taut = true;
  assert.equal(nextCue(g).on, '.t-fissure');
  g.locked = ['fissure'];
  assert.match(cue(g), /plant/);
  pickPath(g.s, 'marksman');
  g.p.tgt = { x: 7, z: 0 };
  assert.match(cue(g), /Back away/);
  g.p.tgt.x += .01;
  assert.match(cue(g), /gold/);
  pickPath(g.s, 'falconer');
  assert.match(cue(g), /falcon/);
});

test('Penitent advice responds to spent souls, live relic radius, a witness and proof', () => {
  const g = visit('cantor'), q = g.bell;
  assert.match(cue(g), /earn a soul/);
  q.count = 1;
  assert.match(cue(g), /call singers/);
  q.vow.voices = 2;
  assert.match(cue(g), /send a singer/);
  pickPath(g.s, 'martyr');
  assert.match(cue(g), /leave a relic/);
  q.vow.relic = { x: 4, z: 0, until: 3, r: 2 };
  assert.match(cue(g), /Step into/);
  g.p.x = 2;
  assert.match(cue(g), /break/);
  g.time = 3;
  assert.match(cue(g), /leave a relic/);
  pickPath(g.s, 'inquisitor');
  assert.equal(nextCue(g).on, '.t-chain');
  q.witness = {};
  q.curse = { proofs: 0 };
  assert.equal(nextCue(g).on, '.t-whirl');
  q.curse.proofs++;
  assert.match(cue(g), /pass sentence/);
});

test('a full mask rack never asks the Penitent to earn another soul while a target enters or a rite recovers', () => {
  for (const id of ['cantor', 'martyr', 'inquisitor']) {
    const g = visit(id);
    g.bell.count = 3;
    g.can = () => 'target';
    assert.match(cue(g), /within reach/);
    g.can = () => 'cd';
    assert.equal(nextCue(g), null);
  }
});

test('round two teaches the last talent only after the first lesson and only while that rank is owned', () => {
  const g = visit('falconer', 32);
  const q = g.quiver;
  q.mastery = { rank: 5, plumes: 3 };
  g.report.drill = 'rounds';
  g.objective = { wave: 1 };
  const lesson = dt => practiceHint(g, dt, true)?.say[0];
  assert.match(lesson(.1), /falcon/);
  logPath(g, 'falconer', 'payoff');
  assert.match(lesson(.1), /struck home/);
  assert.equal(lesson(2), undefined);
  g.objective.wave++;
  assert.match(lesson(.1), /leave a nest/);
  q.mastery.nest = {};
  assert.match(lesson(.1), /Plant three/);
  q.pins = Array.from({length: 3}, () => ({ type: 'normal' }));
  q.mastery.rank = 4;
  assert.equal(lesson(.1), undefined);
  q.mastery.rank = 5;
  assert.match(lesson(.1), /call the flock/);
  assert.equal(practiceHint(g, .1, false), null);
  logPath(g, 'falconer', 'final');
  assert.match(lesson(.1), /Migration/);
  assert.equal(lesson(2), undefined);
});

test('mastery prompts follow live resources, marks and timers, including after a change of path', () => {
  const g = visit('castellan', 40);
  const hint = id => { pickPath(g.s, id); return nextCue(g, true)?.say[0]; };
  const a = g.p.arena;
  Object.assign(a, { seals: 1, until: 4 });
  assert.match(hint('castellan'), /second seal/);
  a.seals = 2;
  assert.match(hint('castellan'), /both seals/);
  const cuts = { n: 2, until: 5 };
  a.cuts.set({}, cuts);
  assert.match(hint('bloodletter'), /three notches/);
  cuts.n = 3;
  assert.match(hint('bloodletter'), /harvest/);
  a.shades = [{ until: 2 }];
  assert.match(hint('revenant'), /second shade/);
  const h = visit('gaoler', 32);
  h.quiver.mastery = { links: 2 };
  h.quiver.pins = [{ type: 'normal' }];
  assert.match(nextCue(h, true).say[0], /spend your links/);
  pickPath(h.s, 'marksman');
  h.quiver.mastery.mark = { perfect: true };
  assert.match(nextCue(h, true).say[0], /white mark/);
  const b = visit('cantor', 32);
  b.bell.vow.voices = 1;
  assert.match(nextCue(b, true).say[0], /three singers/);
  pickPath(b.s, 'martyr');
  assert.match(nextCue(b, true).say[0], /25% life/);
  pickPath(b.s, 'inquisitor');
  b.bell.witness = {};
  b.bell.curse = { proofs: 1 };
  assert.match(nextCue(b, true).say[0], /three proofs/);
  b.bell.curse.proofs = 3;
  assert.match(nextCue(b, true).say[0], /sentence/);
});

test('a report keeps the path and rank at the time of play, including changes mid-fight', () => {
  const g = visit('castellan', 8);
  g.report.engage(g.s);
  assert.deepEqual(pathResults(g.report)[0].stats.map(s => s.n), [0, 0]);
  logPath(g, 'castellan', 'setup', 2);
  logPath(g, 'castellan', 'payoff');
  pickPath(g.s, 'bloodletter');
  logPath(g, 'castellan', 'setup');
  g.s.talents = visit('bloodletter', 32).s.talents;
  logPath(g, 'bloodletter', 'setup', 3);
  logPath(g, 'bloodletter', 'payoff');
  logPath(g, 'bloodletter', 'final');
  g.report.stop('clear', g.s);
  logPath(g, 'bloodletter', 'final');
  g.s.talents = { root: 1 };
  pickPath(g.s, 'revenant');
  const rows = pathResults(JSON.parse(JSON.stringify(reportData(g.report))));
  assert.deepEqual(rows.map(r => [r.id, r.rank, r.stats.map(s => s.n)]),
    [['castellan', 3, [2, 1]], ['bloodletter', 5, [3, 1, 1]]]);
  assert.match(rows[0].note, /18 charted stars/);
  assert.deepEqual(rows[1].stats.map(s => s.label), measures.bloodletter);
});

test('every path has a three-part rank-five report and a different next lesson after each step', () => {
  for (const group of Object.values(PATHS)) for (const id of Object.keys(group)) {
    const g = visit(id, 40), row = () => pathResults(g.report)[0];
    const notes = new Set([row().note]);
    logPath(g, id, 'payoff');
    notes.add(row().note);
    logPath(g, id, 'final');
    notes.add(row().note);
    assert.equal(notes.size, 3);
    assert.equal(row().stats.length, 3);
    assert.ok(row().stats.every(s => s.label && Number.isFinite(s.n)));
  }
});
