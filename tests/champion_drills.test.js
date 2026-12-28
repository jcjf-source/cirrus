import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPION_KINDS } from '../js/champions.js';
import { FOES, TRAITS } from '../js/data.js';
import { ORCHARD_FOES } from '../js/orchard.js';
import { LAMP_FOES } from '../js/lamplit.js';
import { STAIR_FOES } from '../js/stairway.js';
import { championKind, championTrait, PACKS, packName, drillVoyage, practiceCrew, practiceKit } from '../js/practice.js';
import { decode } from '../js/saves.js';

test('every champion link opens a safe comparison on its home landing and leaves no drill in the save', () => {
  const ids = Object.keys(PACKS).filter(championKind);
  assert.deepEqual(ids, CHAMPION_KINDS.map(kind => 'champion-' + kind));
  assert.deepEqual(new Set(ids.map(championTrait)), new Set(TRAITS.map(t => t.id)));
  for (const id of ids) {
    const kind = championKind(id), p = practiceCrew(id);
    assert.equal(p.drill, id);
    assert.equal(p.safe, true);
    const home = LAMP_FOES[kind] ? 'lamps' : STAIR_FOES[kind] ? 'stair' : ORCHARD_FOES[kind] ? 'orchards' : 'shelf';
    assert.equal(p.preview.id, home + '.arrival');
    assert.deepEqual(PACKS[id], { [kind]: 2 });
    assert.ok(packName(id).includes(FOES[kind].name));
    const [hero] = decode(JSON.stringify(p.account)).heroes;
    assert.equal(hero.node, p.preview.id);
    assert.equal(hero.boss, null);
    assert.equal(hero.length, 0);
    assert.deepEqual(hero.omens, []);
    assert.ok(!('drill' in p.account.heroes[0]) && !('drill' in hero));
    const v = drillVoyage(p.account.chart, hero, 3, id);
    assert.deepEqual([v.node, v.drill, v.tier, v.length], [hero.node, id, 3, 0]);
  }
});

test('champion links accept the same fixed builds and Keep gear as ordinary drills', () => {
  const opts = new URLSearchParams({ kit: 'quake', level: 13, face: 'eclipse' });
  for (const id of ['keeper', 'champion-keeper', 'champion-votary', 'champion-graft']) {
    const p = practiceCrew(id, opts), [hero] = p.account.heroes;
    practiceKit(hero, p.kit, p);
    assert.equal(hero.lvl, 13);
    assert.ok(hero.socket?.eclipse);
    const before = structuredClone(hero.gear);
    practiceKit(hero, '', p);
    assert.deepEqual(hero.gear, before);
    assert.deepEqual(decode(JSON.stringify(p.account)), p.account);
  }
});

test('ordinary packs, sites, bosses and unknown ids cannot accidentally select a champion', () => {
  const { chart, heroes: [hero] } = practiceCrew('').account;
  for (const id of ['usher', 'fountain', 'orchards.arrival', 'pascal', 'constructor', 'champion-constructor',
    'champion-wisp', 'champion-boss', 'champion-votary-extra', 'champion-']) {
    assert.equal(championKind(id), undefined);
    assert.equal(championTrait(id), undefined);
    if (id === 'usher' || id === 'fountain') {
      assert.equal(practiceCrew(id).drill, id);
      assert.ok(packName(id));
    } else {
      assert.equal(practiceCrew(id).drill, null);
      assert.equal(drillVoyage(chart, hero, 1, id), null);
    }
  }
});
