import test from 'node:test';
import assert from 'node:assert/strict';
import { attackNote } from '../js/attack_notes.js';
import { NODES } from '../js/atlas.js';
import { CHAMPION_KINDS, championScale } from '../js/champions.js';
import { reportData, startReport } from '../js/combat_report.js';
import { ELITE_NAMES, FOES, TRAITS } from '../js/data.js';
import { filterGuide, guideEntries, guideLead, orderedMoves } from '../js/guide_entries.js';
import { championTrait, packName } from '../js/practice.js';
import { fatalArt, fatalMove, lastBlow, retryHint } from '../js/report_book.js';
import { newAccount } from '../js/saves.js';

function game(dev = false) {
  const { chart, heroes } = newAccount({ practice: dev });
  return { s: heroes[0], conquest: chart, dev, node: NODES['shelf.arrival'], threat: 1 };
}

test('the champion primer is available immediately and every visible name finds its trait', () => {
  const entries = guideEntries(game()), [primer] = filterGuide(entries, 'champions', '');
  assert.equal(primer.name, 'Champions');
  assert.equal(filterGuide(entries, 'all', 'champion')[0], primer);
  assert.equal(primer.moves.filter(m => m.trait).length, TRAITS.length);
  for (const { id, name } of TRAITS) {
    for (const suffix of ELITE_NAMES) {
      const query = name + ' ' + suffix;
      assert.equal(filterGuide(entries, 'all', query)[0], primer, query);
      const trait = orderedMoves(primer, query)[0];
      assert.equal(trait.move, id);
      assert.ok(trait.hint.length);
    }
  }
  for (const [word, move] of [['stagger', 'break'], ['Broken', 'execute'], ['execution', 'execute'],
    ['35%', 'quick'], ['bolts', 'blaze'], ['shield', 'aegis'], ['prize', 'prize'],
    ['auto-scrap', 'prize'], ['hold', 'prize'], ['loot', 'prize'], ['sift', 'prize']]) {
    assert.equal(filterGuide(entries, 'champions', word)[0], primer);
    assert.equal(orderedMoves(primer, word)[0].move, move, word);
  }
  assert.match(orderedMoves(primer, 'Broken · Strike')[0].hint, /Attack.*3\.6 seconds.*40%.*25 Umbra/);
  assert.match(orderedMoves(primer, 'champion prize')[0].hint, /Rare or better.*Auto-scrap.*ship’s hold/);
  assert.match(orderedMoves(primer, 'bolts')[0].hint, /10 bolts after 3s.*4\.5s.*nameplate ring.*1s.*Step back.*rays/);
  assert.match(orderedMoves(primer, 'shield')[0].hint, /2s.*22%.*8s.*nameplate ring.*1s.*Break its guard/);
  assert.doesNotMatch(orderedMoves(primer, '35%')[0].hint, /nameplate ring/);
});

for (const practice of [false, true]) test('the creature and its trait share the fatal move in ' +
    (practice ? 'Practice' : 'the campaign') + ' without changing hero or report data', () => {
  const g = game(practice);
  g.conquest.records['shelf.ruler'] = 1;
  const before = structuredClone(g);
  for (const kind of CHAMPION_KINDS) {
    const creature = guideEntries(g).find(e => e.id === kind);
    if (!practice && ['lamps', 'stair'].includes(guideEntries(game(true)).find(e => e.id === kind).group)) {
      assert.equal(creature, undefined);
      continue;
    }
    assert.equal(creature.scale, championScale(kind));
    for (const { id, name } of TRAITS) {
      const hit = Object.freeze({ kind, champion: id, move: creature.moves[0].move });
      const r = Object.freeze({ result: 'death', recent: Object.freeze([hit]) });
      const pages = guideEntries(g, r), primer = guideLead(pages, r), page = pages.find(e => e.id === kind);
      assert.equal(primer.id, 'champions');
      assert.equal(primer.last, 'Killing blow');
      assert.equal(orderedMoves(primer, '')[0].move, id);
      assert.equal(primer.source.id, kind);
      assert.equal(primer.source.name, FOES[kind].name);
      assert.equal(primer.source.scale, championScale(kind));
      assert.deepEqual(primer.source.attack, attackNote(null, hit));
      assert.equal(page.champion, name);
      assert.equal(page.last, primer.last);
      assert.equal(orderedMoves(page, '')[0].hint, primer.source.attack.hint);
    }
  }
  assert.deepEqual(g, before);
});

test('detached shots keep only their original trait and a later ordinary wound takes precedence', () => {
  const g = game();
  startReport(g);
  const wound = (src, move) => g.report.wound(g.s, src, 'enemy', 18, 11, 68, 80, move);
  const src = { kind: 'votary', elite: { id: 'aegis' } };
  wound(src, 'slash');
  src.elite.id = 'quick';
  assert.equal(g.report.recent.at(-1).champion, 'aegis');
  assert.equal(guideLead(guideEntries(g), g.report).last, 'Last hit');
  for (const [kind, champion, move] of [['candle', 'blaze', 'blaze'], ['votary', 'aegis', 'shards'],
    ['choir', 'quick', 'choir'], ['weaver', 'aegis', 'weaver']]) {
    const shot = { kind, projectile: true, champion };
    wound(shot, move);
    delete shot.champion;
    const r = reportData(g.report), hit = r.recent.at(-1);
    assert.equal(hit.champion, champion);
    assert.equal(guideLead(guideEntries(g, r), r).source.attack.name, hit.attack);
  }
  for (const src of [{ kind: 'votary' }, { kind: 'votary', champion: 'execute' }, { kind: 'wisp', champion: 'quick' },
    { kind: 'boss', elite: { id: 'blaze' } }, { projectile: true, champion: 'aegis' }]) {
    wound(src, 'slash');
    assert.equal(Object.hasOwn(g.report.recent.at(-1), 'champion'), false);
    assert.notEqual(guideLead(guideEntries(g), g.report)?.id, 'champions');
  }
});

test('the defeat lesson identifies the champion and keeps the exact attack counter and portrait', () => {
  const g = game(true);
  for (const [kind, move, champion] of [['votary', 'slash', 'aegis'], ['choir', 'count', 'quick'],
    ['candle', 'blaze', 'blaze'], ['hart', 'shards', 'quick']]) {
    startReport(g);
    g.report.wound(g.s, { kind, champion }, 'enemy', 53, 40, 25, 80, move);
    assert.equal(lastBlow(g.report), '');
    g.report.stop('death', g.s);
    const r = reportData(g.report), lesson = attackNote(null, r.recent.at(-1));
    const name = TRAITS.find(t => t.id === champion).name;
    assert.equal(lastBlow(r), FOES[kind].name + ' (' + name + ' champion) dealt 40 damage. You had 25 life.');
    assert.equal(fatalMove(r), lesson.name);
    assert.equal(retryHint(r), lesson.hint);
    assert.ok(fatalArt(r).includes(move === 'shards' ? 'omen-splinter' : 'foe-' + kind));
  }
});

test('each comparison drill highlights the actual champion before a hit and distinguishes the ordinary twin', () => {
  const g = game(true);
  for (const kind of CHAMPION_KINDS) {
    const drill = 'champion-' + kind;
    const r = { drill, practice: true, recent: [] };
    const entries = guideEntries(g, r), primer = guideLead(entries, r);
    assert.equal(primer.id, 'champions');
    assert.equal(primer.source.id, kind);
    assert.equal(primer.last, undefined);
    assert.equal(orderedMoves(primer, '')[0].move, championTrait(drill));
    assert.equal(orderedMoves(primer, '')[0].featured, true);
    assert.equal(filterGuide(entries, 'all', packName(drill))[0].id, kind);
    const move = entries.find(e => e.id === kind).moves[0].move;
    r.recent.push({ kind, move });
    const plain = guideLead(guideEntries(g, r), r);
    assert.equal(plain.id, kind);
    assert.equal(plain.champion, undefined);
    r.recent.push({ kind, move, champion: championTrait(drill) });
    const hit = guideLead(guideEntries(g, r), r);
    assert.equal(hit.id, 'champions');
    assert.equal(hit.last, 'Last hit');
    assert.equal(hit.moves.some(m => m.featured), false);
  }
});

test('a nickname, locked foe or Practice report cannot expose an unavailable campaign entry', () => {
  const g = game();
  for (const r of [
    { recent: [{ kind: 'gardener', champion: 'blaze', move: 'thorn' }] },
    { recent: [{ kind: 'votary', champion: 'quick', move: 'slash' }], practice: true },
    { drill: 'champion-cherub' }, { drill: 'champion-choir' },
    { recent: [{ kind: 'champions', champion: 'quick' }] },
  ]) {
    const entries = guideEntries(g, r);
    assert.equal(guideLead(entries, r), undefined);
    for (const query of ['cherub', 'gardener', 'grafting', 'pair']) assert.deepEqual(filterGuide(entries, 'all', query), []);
    assert.equal(entries.find(e => e.id === 'champions').source, undefined);
  }
});
