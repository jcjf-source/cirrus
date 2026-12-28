// The damage bot drives the real game in Node. These short fights check the
// wiring. They say nothing about whether the numbers are well balanced.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { checkSettings, simulate, variants } from '../tools/damage-sim.mjs';
import settings from '../tools/damage-bot.settings.mjs';
import { SKILLS, TALENTS } from '../js/data.js';
import { BOSSES } from '../js/bosses.js';

const quick = { seconds: 12, fightLimit: 12, skills: ['roar', 'chain', 'leap', 'fissure'] };
const fight = (change, target = 'dummy', seed = 1) => simulate(checkSettings({ ...quick, ...change }), target, seed);
const each = (r, id) => r.sources[id].damage / r.sources[id].hits;
after(() => setImmediate(() => process.exit())); // the game leaves timers running

test('the settings file in the repository is valid', () => {
  assert.equal(variants(settings).length, 1 + Object.keys(settings.compare).length);
});

test('one seed gives one result, whatever was fought before it', async () => {
  const plain = r => JSON.parse(JSON.stringify(r));
  const first = plain(await fight({}, 'fountain', 3));
  await fight({}, 'pascal');
  assert.deepEqual(plain(await fight({}, 'fountain', 3)), first);
  assert.notDeepEqual(plain(await fight({}, 'dummy', 2)).sources, plain(await fight({}, 'dummy', 1)).sources);
});

test('every hit is credited and the target stays put', async () => {
  for (const target of ['dummy', 'crowd', 'pascal']) {
    const r = await fight({}, target);
    assert.ok(r.damage > 0 && r.seconds > 11.9, target);
    assert.ok(Math.abs(Object.values(r.sources).reduce((n, q) => n + q.damage, 0) - r.damage) < 0.01, target);
    assert.equal(r.taken, 0, target);
  }
});

test('new numbers change the fight and leave the game’s own tables alone', async () => {
  const before = JSON.stringify([SKILLS, TALENTS]), mult = SKILLS.fissure.mult;
  const base = await fight({}), tuned = await fight({ tune: { 'skills.fissure.mult': mult * 3, 'bosses.pascal.hp': 10 } });
  assert.ok(each(tuned, 'fissure') > each(base, 'fissure') * 2);
  assert.equal(JSON.stringify([SKILLS, TALENTS]), before);
  assert.ok(!BOSSES.dummy && BOSSES.pascal.hp !== 10);
});

// A multiplier of zero leaves the game's minimum of one per hit, so this also
// checks that the bot names each hit the way the combat report does.
test('damage multipliers reach the source named in the report', async () => {
  const off = Object.fromEntries(['blade', 'heavy', 'chain', 'leap', 'fissure', 'bleed', 'applause', 'echo', 'verse'].map(id => [id, 0]));
  const r = await fight({ seconds: 25, damage: off, bonus: { bleedc: 1, echo: 0.5 }, gear: { gloves: { power: 'applause' } },
    fragment: { id: 'verse', skill: 'fissure' } });
  for (const id of Object.keys(off)) assert.equal(each(r, id), 1, id);
});

test('gear, stars and bonus stats reach the hero', async () => {
  const base = await fight({ seconds: 1 });
  const r = await fight({ seconds: 1, stars: 'c1 c3', bonus: { crit: 0.1 }, gear: { sword: { temper: 6 } } });
  assert.ok(Math.abs(r.sheet.crit - base.sheet.crit - 0.1) < 1e-9);
  assert.ok(Math.abs(r.sheet.inc - base.sheet.inc - 0.1) < 1e-9);
  assert.ok(r.sheet.max > base.sheet.max * 1.25);
});

test('without protection a boss can win', async () => {
  const r = await fight({ invulnerable: false, drinkBelow: 0, fightLimit: 120, skills: [] }, 'aurelienne');
  assert.equal(r.result, 'died');
  assert.ok(r.taken > 0);
});

test('mistakes in the settings are named', () => {
  for (const [change, message] of [
    [{ target: ['dummy'] }, /Unknown setting: "target"/], [{ targets: ['pascall'] }, /pascall/],
    [{ tune: { 'skills.fisure.mult': 2 } }, /no "fisure"/], [{ tune: { 'skills.fissure.name': 2 } }, /not a number/],
    [{ damage: { swings: 2 } }, /damage/], [{ stars: 'c1 cK' }, /cK does not touch/],
    [{ gear: { ring: { power: 'daybreak' } } }, /gear.ring.power/], [{ skills: ['jump'] }, /skills/],
  ]) assert.throws(() => checkSettings(change), message);
  assert.throws(() => variants({ compare: { Idea: { level: 99 } } }), /Idea.*level/);
});
