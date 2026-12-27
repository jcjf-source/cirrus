import test from 'node:test';
import assert from 'node:assert/strict';
import { switchWarning, titleLabel } from '../js/characters.js';
import { fresh, newAccount } from '../js/saves.js';
import { practiceCrew } from '../js/practice.js';

function title() {
  const account = newAccount(), s = account.heroes[0];
  s.isle = 'Halcyon Steps';
  return { s, account, mode: 'title', store: { original: null } };
}

test('the title distinguishes a first launch from a saved hero who has yet to land a kill', () => {
  const g = title();
  assert.deepEqual(titleLabel(g), ['Set sail']);
  g.s.shards = 24;
  g.store.original = JSON.stringify(g.account);
  assert.deepEqual(titleLabel(g), ['Continue', 'Level 1 · Halcyon Steps']);
  g.account.heroes.unshift(fresh());
  g.account.active = 1;
  assert.deepEqual(titleLabel(g), ['Continue', 'Hero 2 · Level 1, Halcyon Steps']);
  g.s.finished = true;
  assert.equal(titleLabel(g)[0], 'Board the ship');
  g.crownLive = true;
  assert.equal(titleLabel(g)[0], 'Resume run');
  g.dev = true;
  assert.equal(titleLabel(g)[0], 'Practice');
});

test('Practice previews the requested level and actual target before applying a kit', () => {
  for (const [target, level, detail] of [
    ['champion-votary', 11, 'Level 11 · Gilded Votary pair'],
    ['champion-cherub', 40, 'Level 40 · Rotten Cherub pair'],
    ['aurelienne', 3, 'Level 3 · Aurelienne'],
    ['stair.arrival', 18, 'Level 18 · First Breath'],
    ['rehearsal', 0, 'Level 8 · The Rehearsal'],
    ['unknown', 41, 'Level 8 · Choose a voyage'],
  ]) {
    const practice = practiceCrew(target, new URLSearchParams({ level }));
    const account = practice.account, s = account.heroes[0];
    const before = structuredClone(s);
    assert.deepEqual(titleLabel({ dev: true, practice, account, s }), ['Practice', detail]);
    assert.deepEqual(s, before);
  }
});

test('a blocked browser, a protected file and a newer tab give distinct messages', () => {
  const g = title();
  g.readOnly = true;
  for (const [issue, pattern] of [['unavailable', /storage unavailable/i], ['protected', /protected/], ['conflict', /Characters/]]) {
    g.saveIssue = issue;
    const [action, note] = titleLabel(g);
    assert.equal(action, 'Play temporarily');
    assert.match(note, pattern);
  }
});

test('only live attempts and loose drops require another step before changing heroes', () => {
  const g = title();
  assert.equal(switchWarning(g), '');
  g.mode = 'play';
  assert.match(switchWarning(g), /ends this attempt/i);
  g.s.finished = true;
  assert.equal(switchWarning(g), '');
  g.loot = [{ it: { set: 'vigil' } }, { it: { myth: 'grasp' } }, { it: { champion: 'votary' } }, { gone: true, it: { coin: 4 } }];
  assert.equal(switchWarning(g), '');
  g.loot.push({ it: { rarity: 2 } });
  assert.match(switchWarning(g), /loose drops/);
  assert.match(switchWarning(g), /champion prizes/);
  g.s.finished = false;
  assert.match(switchWarning(g), /ends this attempt.*loose drops/);
  g.docked = true;
  assert.equal(switchWarning(g), '');
});
