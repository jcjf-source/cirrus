import test from 'node:test';
import assert from 'node:assert/strict';
import { attackNote } from '../js/attack_notes.js';
import { guideEntries, filterGuide, guideLead, markNearby, orderedMoves, caption } from '../js/guide_entries.js';
import { bossArt, foeArt } from '../js/icons.js';
import { COURTS } from '../js/roster.js';
import { NODES } from '../js/atlas.js';
import { LAMP_FOES } from '../js/lamplit.js';
import { STAIR_FOES } from '../js/stairway.js';
import { reportData, startReport } from '../js/combat_report.js';
import { newAccount } from '../js/saves.js';

function game(dev = false) {
  const { chart, heroes } = newAccount({ practice: dev });
  return { s: heroes[0], conquest: chart, dev };
}

test('the paused guide shows only living, visible, discovered foes, nearest first', () => {
  const foe = (kind, x, more) => ({ kind, x, z: 0, st: 'chase', plat: 0, m: { root: { visible: true } }, ...more });
  const hidden = { root: { visible: false } };
  const g = { ...game(), mode: 'play', paused: true, here: 0, p: { x: 0, z: 0 },
    report: { result: 'live', recent: [] }, active: f => f.st !== 'idle',
    foes: [
      foe('wisp', 5, { st: 'idle' }), foe('votary', 6), foe('votary', 0, { elite: { id: 'quick' } }),
      foe('choir', -2), foe('pilgrim', 4, { horde: true, m: hidden }),
      foe('weaver', 2, { enter: {} }), foe('candle', 12, { m: hidden }), foe('runner', 15),
      foe('sentinel', 3, { born: 1 }), foe('hart', 4, { dead: true }), foe('mason', 7, { st: 'idle', plat: 1 }),
      foe('boss', 1), foe('maw', 1), foe('wickrunner', 1), foe('prefect', 1),
    ] };
  const entries = guideEntries(g), before = structuredClone(g.foes);
  markNearby(entries, g, f => f.x >= 0);
  const nearby = filterGuide(entries, 'nearby', '');
  assert.deepEqual(nearby.map(e => e.id), ['votary', 'pilgrim', 'wisp']);
  assert.equal(guideLead(entries, g.report), nearby[0]);
  assert.equal(filterGuide(entries, 'nearby', 'Swift')[0], nearby[0]);
  assert.equal(filterGuide(entries, 'all', 'nearby').length, 3);
  assert.match(caption(nearby[0]), /Nearby/);
  assert.deepEqual(g.foes, before);
  g.report.recent.push({ kind: 'hart', move: 'rush' });
  const last = guideEntries(g);
  markNearby(last, g, () => true);
  assert.equal(guideLead(last, g.report).id, 'hart');
  for (const state of [{ paused: false }, { mode: 'dead' }, { cine: {} }, { docked: true }, { p: { dead: true } }]) {
    const copy = guideEntries(g);
    markNearby(copy, { ...g, ...state }, () => true);
    assert.deepEqual(filterGuide(copy, 'nearby', ''), []);
  }
});

test('the guide covers the two playable realms with painted portraits and the exact combat report counters', () => {
  const g = game();
  g.conquest.records = Object.fromEntries(Object.keys(NODES).map(id => [id, 1]));
  const entries = guideEntries(g).filter(e => e.group !== 'champions');
  assert.equal(entries.length, 31);
  assert.equal(new Set(entries.map(e => e.id)).size, entries.length);
  assert.deepEqual(new Set(entries.filter(e => e.group === 'court').map(e => e.id)), new Set([...COURTS.shelf, ...COURTS.orchards]));
  for (const entry of entries) {
    const boss = entry.group === 'court';
    assert.ok(boss ? !bossArt(entry.id).includes('boss-other') : foeArt(entry.id), entry.id);
    assert.ok(entry.name && entry.tip && entry.moves.length, entry.id);
    for (const { move, name, hint } of entry.moves) {
      const note = attackNote(entry.id, { id: boss ? 'boss' : entry.name, move: move === 'echo' ? 'echo-leap' : move });
      assert.equal(hint, note.hint);
      if (move !== 'echo') assert.equal(name, note.name);
    }
  }
});

test('the eight later creatures, drill names and floor hazard stay in Practice even with a completed chart', () => {
  const g = game(true), entries = guideEntries(g);
  assert.equal(entries.length, 40);
  assert.equal(new Set(entries.map(e => e.id)).size, 40);
  for (const [group, roster] of [['lamps', LAMP_FOES], ['stair', STAIR_FOES]]) {
    const pages = filterGuide(entries, group, '');
    assert.deepEqual(pages.map(e => e.id), Object.keys(roster));
    for (const page of pages) {
      assert.match(caption(page), /Practice/);
      assert.ok(foeArt(page.id).includes('foe-' + page.id + '.webp'), page.id);
      assert.equal(page.name, roster[page.id].name);
      assert.ok(page.tip && page.moves.length);
      for (const move of page.moves) {
        assert.deepEqual(attackNote(null, move), { name: move.name, hint: move.hint });
        assert.ok(move.name && move.hint);
      }
    }
  }
  assert.equal(filterGuide(entries, 'all', 'Practice').length, 8);
  assert.equal(filterGuide(entries, 'all', 'Waxworks').length, 3);
  assert.equal(filterGuide(entries, 'all', 'Rehearsal').length, 4);
  assert.equal(guideLead(entries, { drill: 'waxworks' }).id, 'porter');
  assert.equal(guideLead(entries, { drill: 'rehearsal' }).id, 'prefect');
  assert.equal(guideLead(entries, { drill: 'page' }).id, 'page');
  g.dev = false;
  g.conquest.records = Object.fromEntries(Object.keys(NODES).map(id => [id, 1]));
  for (const recent of [[{ move: 'waxFire' }], [{ kind: 'choir', move: 'count' }], [{ kind: 'imp', move: 'bellSpin' }]]) {
    const normal = guideEntries(g, { node: 'lamps.west', recent });
    assert.equal(normal.length, 32);
    assert.equal(guideLead(normal, { drill: 'rehearsal' }), undefined);
    for (const query of ['practice', 'wick runner', 'clapper imp', 'waxworks', 'rehearsal', 'prefect'])
      assert.deepEqual(filterGuide(normal, 'all', query), []);
  }
});

test('the three new site hazards explain the killing blow only in Practice', () => {
  for (const [move, node] of [['vat', 'lamps.west'], ['spindle', 'lamps.tide'], ['pendulum', 'stair.tide']]) {
    const report = { node, result: 'death', recent: [{ move }] };
    const page = guideEntries(game(true), report)[0];
    assert.equal(page.id, node);
    assert.equal(page.name, NODES[node].name);
    assert.equal(page.last, 'Killing blow');
    assert.ok(page.tip && page.moves[0].hint && page.moves[0].last);
    assert.equal(page.moves[0].name, attackNote(null, { move }).name);
    assert.ok(!guideEntries(game(false), report).some(e => e.group === 'hazard' || e.last));
  }
});

test('Practice status messages and visual cues lead to the exact counter', () => {
  const entries = guideEntries(game(true));
  for (const [text, id, move] of [
    ['Drenched', 'porter', 'spill'], ['Softened', 'waxknight', 'waxGuard'], ['Kindled', 'lampthief', 'light'],
    ['black line', 'wickrunner', 'wick'], ['Lost count', 'prefect', 'count'], ['pale flash', 'page', 'pageEcho'],
    ['Toppled', 'imp', 'bellSpin'], ['Guarded', 'stall', 'stamp'], ['exposed legs', 'stall', 'step'],
  ]) {
    const page = filterGuide(entries, 'all', text)[0];
    assert.equal(page.id, id, text);
    assert.equal(orderedMoves(page, text)[0].move, move, text);
  }
});

test('Practice wounds and copied attacks retain their source, even when a Prefect directs another shooter', () => {
  const g = { ...game(true), threat: 1, node: NODES['stair.arrival'] };
  startReport(g);
  for (const [kind, move] of [
    ['porter', 'spill'], ['porter', 'shove'], ['wickrunner', 'wick'], ['waxknight', 'mace'], ['lampthief', 'claws'],
    ['prefect', 'fork'], ['prefect', 'count'], ['choir', 'count'], ['page', 'pageEcho'], ['imp', 'bellSpin'],
    ['stall', 'stamp'], ['stall', 'step'],
  ]) {
    g.report.wound(g.s, { kind, projectile: move === 'count' }, 'enemy', 12, 8, 90, 100, move);
    const hit = reportData(g.report).recent.at(-1);
    const page = guideLead(guideEntries(g), g.report);
    assert.equal(page.id, kind);
    assert.equal(page.last, 'Last hit');
    assert.equal(orderedMoves(page, '')[0].name, hit.attack);
    assert.equal(orderedMoves(page, '')[0].move, move);
    assert.equal(page.moves.filter(m => m.last).length, 1);
  }
  g.report.wound(g.s, null, 'enemy', 10, 10, 7, 100, 'waxFire');
  g.report.stop('death', g.s);
  const hazard = guideLead(guideEntries(g), g.report);
  assert.equal(hazard.group, 'hazard');
  assert.equal(hazard.last, 'Killing blow');
  assert.equal(hazard.moves[0].name, 'Burning wax');
  assert.equal(guideEntries(g, null).some(e => e.last), false);
});

test('meeting a boss or a crew clear adds its page, while unavailable realms and secret courts stay out of search', () => {
  const g = game();
  const find = (text, group = 'all') => filterGuide(guideEntries(g), group, text).map(e => e.id);
  assert.equal(find('').length, 18);
  assert.deepEqual(find(''), find('   '));
  assert.deepEqual(find('', 'court'), []);
  assert.deepEqual(find('Gardener'), []);
  assert.deepEqual(find('guest'), []);
  g.s.faced.push('aurelienne', 'lamp');
  assert.deepEqual(find('hAlo BURST', 'shelf'), ['aurelienne']);
  assert.deepEqual(find('', 'orchards'), []);
  g.conquest.records['shelf.ruler'] = 1;
  g.conquest.records['shelf.a'] = 2;
  assert.deepEqual(find('BÔSS  rim'), ['pascal']);
  assert.deepEqual(find("mason's panel"), ['keeper']);
  assert.deepEqual(find('  GÁRDENER hedge ', 'orchards'), ['gardener']);
  assert.deepEqual(find('guest'), []);
  g.s.faced.push('guest');
  assert.deepEqual(find('guest'), ['guest']);
  assert.deepEqual(find('<img>'), []);
});

test('a selected report puts the exact wound first without changing saved data or future pages', () => {
  const g = game(true);
  const recent = Object.freeze([Object.freeze({ id: 'boss', move: 'echo-fissure' })]);
  const report = Object.freeze({ boss: 'guest', result: 'death', recent });
  const before = structuredClone(g);
  const entry = guideEntries(g, report).find(e => e.last);
  assert.equal(entry.id, 'guest');
  assert.equal(entry.last, 'Killing blow');
  const clear = { ...report, result: 'clear' };
  assert.equal(guideEntries(g, clear).find(e => e.last).last, 'Last hit');
  assert.equal(guideEntries(g, { ...clear, fellOnClear: true }).find(e => e.last).last, 'Killing blow');
  assert.equal(orderedMoves(entry, '')[0].name, 'Reflected Earthsplitter');
  assert.equal(orderedMoves(entry, 'overhead slam')[0].move, 'slam');
  assert.equal(entry.moves.filter(m => m.move === 'echo').length, 1);
  assert.equal(guideEntries(g).some(e => e.last), false);
  assert.deepEqual(g, before);
});

test('search favours names over incidental mentions and recognises court warnings from the HUD', () => {
  const entries = guideEntries(game(true));
  assert.equal(filterGuide(entries, 'all', 'gardener')[0].id, 'gardener');
  assert.equal(filterGuide(entries, 'all', 'cherub')[0].id, 'cherub');
  for (const [query, id, move] of [
    ['break the wires', 'doves', 'wire'], ['reach the dark', 'aurelienne', 'judge'],
    ['cage closing', 'stag', 'close'], ['Pippin Watch the seed', 'pippin', 'split'],
    ['leave the shade', 'parasol', 'snap'], ['Steps Pascal', 'pascal', 'steps'],
  ]) {
    const first = filterGuide(entries, 'court', query)[0];
    assert.equal(first.id, id, query);
    assert.equal(orderedMoves(first, query)[0].move, move, query);
  }
});

test('shots, extra attacks and hazards on the approach are never credited to the destination boss', () => {
  const g = game(true);
  const last = (hit, boss = 'doves') => guideEntries(g, { boss, recent: [hit] }).find(e => e.last);
  for (const [kind, move] of [['hound', 'pounce'], ['mason', 'water'], ['keeper', 'shards'], ['votary', 'blaze']]) {
    const page = last({ kind, move });
    assert.equal(page.id, kind);
    assert.equal(orderedMoves(page, '')[0].move, move);
  }
  for (const move of ['jet', 'reflection', 'pear']) {
    assert.equal(last({ move }).group, 'hazard');
  }
  assert.equal(last({ id: 'Eclipse bombardment' }).id, 'ash');
  const candles = last({ id: 'Falling Candles', move: 'ash' });
  assert.equal(candles.id, 'ash');
  assert.equal(candles.moves[0].name, 'Falling Candles');
  assert.equal(candles.moves[0].last, true);
  assert.match(candles.tip, /omen/);
  assert.equal(last({ id: 'boss', move: 'choir' }, 'choir'), undefined);
  assert.equal(last({ id: 'Hazard' }), undefined);
  assert.equal(last({ id: 'Hazard', move: 'toString' }), undefined);
  const jet = guideEntries(g, { node: 'shelf.watch', recent: [{ move: 'jet' }] })[0];
  assert.equal(jet.id, 'shelf.watch');
  assert.equal(jet.name, 'The Last Fountain');
  assert.equal(jet.moves[0].name, 'Fountain jet');
});
