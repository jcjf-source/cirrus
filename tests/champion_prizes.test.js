import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPION_KINDS } from '../js/champions.js';
import { FOES, BAG_SIZE, SETS, makeItem, makeSignature, makeTrophy } from '../js/data.js';
import { matchingItems } from '../js/bag_query.js';
import { reserveDrop, withHold, deliverDrops, claimItems, pickedUp, collectIslandItems, islandItems } from '../js/hold.js';
import { decode, newAccount } from '../js/saves.js';
import { VoyageSpoils } from '../js/voyage_spoils.js';

const prize = (kind, item = makeItem(7, 2, 'sword')) => Object.assign(item, { champion: kind });

test('all champion prizes retain their source across export, search and hold claims', () => {
  const a = newAccount(), h = a.heroes[0];
  const items = CHAMPION_KINDS.map((id, i) => prize(id, i % 3 === 0 ? makeItem(8, 3)
    : i % 3 === 1 ? makeItem(8, 2, null, null, SETS[1].pieces[0]) : undefined));
  h.parcel.push(makeItem(8, 2));
  for (const it of items) {
    assert.ok(reserveDrop(h, it));
    assert.equal(reserveDrop(h, it), false);
  }
  const hero = decode(JSON.stringify(withHold(a, h))).heroes[0];
  assert.deepEqual(matchingItems(hero, hero.parcel, { view: 'champion' }), items);
  assert.deepEqual(matchingItems(hero, hero.parcel, { search: 'champion prize' }), items);
  for (const it of items) {
    const shown = matchingItems(hero, hero.parcel, { search: FOES[it.champion].name, view: 'champion' });
    assert.ok(shown.some(q => q.champion === it.champion));
  }
  hero.bag = Array.from({ length: BAG_SIZE - 1 }, () => makeItem(8, 1));
  assert.deepEqual(claimItems(hero, hero.parcel.slice(1)), [{ ...items[0], fresh: 1 }]);
  assert.deepEqual(hero.parcel.slice(1), items.slice(1));
  assert.deepEqual([...deliverDrops(h)], items);
  assert.equal(deliverDrops(h), null);
});

test('the report follows the same prize from floor to hero, even with a duplicate id', () => {
  const a = newAccount(), h = a.heroes[0], report = new VoyageSpoils();
  const item = prize('votary'), other = { ...makeItem(5, 1), id: item.id };
  const places = floor => report.rows(h, floor, true).map(row => [row.drop.champion, row.place]);
  reserveDrop(h, item);
  report.note(item);
  report.note(other);
  report.collect(other, 9);
  assert.deepEqual(places([{ it: item }]), [['votary', 'island'], [undefined, 'scrap']]);
  pickedUp(h, item);
  h.gear.sword = item;
  report.note(item, 'taken');
  assert.deepEqual(places([]), [['votary', 'worn'], [undefined, 'scrap']]);
  assert.equal(deliverDrops(h), null);
  assert.equal(withHold(a, h), a);
  assert.equal(decode(JSON.stringify(a)).heroes[0].gear.sword.champion, 'votary');
});

test('save imports only accept a real champion source on eligible equipment', () => {
  const a = newAccount(), h = a.heroes[0];
  assert.doesNotThrow(() => decode(JSON.stringify(a)));
  for (const item of [
    prize('boss'), prize('noSuchFoe'), prize(['votary']), prize(null),
    prize('votary', makeItem(4, 1)), prize('mason', makeSignature(7, 'guest')), prize('keeper', makeTrophy(7, 'guest')),
  ]) {
    h.bag = [item];
    assert.throws(() => decode(JSON.stringify(a)), /readable Cirrus save/);
  }
});

test('a cleared island offers only remaining ordinary equipment, highest rarity and level first', () => {
  const crew = newAccount(), h = crew.heroes[0], spoils = new VoyageSpoils();
  const low = makeItem(12, 1), mid = makeItem(6, 2), best = makeItem(9, 2), other = { ...best };
  const stored = prize('keeper'), removed = [];
  const g = {
    mode: 'play', paused: true, s: h, report: { result: 'clear', spoils },
    loot: [low, mid, other, best, stored, makeItem(8, 3), makeItem(7, 2, null, null, SETS[0].pieces[0]), { coin: 5 }]
      .map(it => ({ it })).concat([{ it: makeItem(7, 2), gone: true }, { it: makeItem(7, 1), sift: true }]),
    removeDrop(l) { removed.push(l.it); },
    clearBagReminder() { this.cleared = (this.cleared || 0) + 1; },
  };
  h.finished = true;
  h.bag = Array.from({ length: BAG_SIZE - 2 }, () => makeItem(3, 1));
  const gear = { ...h.gear };
  reserveDrop(h, stored);
  for (const l of g.loot) spoils.note(l.it);
  assert.deepEqual(islandItems(g), [other, best, mid, low]);
  assert.deepEqual(collectIslandItems(g, [low, mid, best, best, stored]), [best, mid]);
  assert.deepEqual(removed, [mid, best]); // The scene is traversed in floor order.
  assert.equal(h.bag.length, BAG_SIZE);
  assert.equal(h.bag.at(-2), best);
  assert.equal(best.fresh, 1);
  assert.deepEqual(h.gear, gear);
  assert.deepEqual(collectIslandItems(g, [best, other, low]), []);
  assert.equal(g.cleared, 1);
  assert.deepEqual(islandItems(g), [other, low]);
  const rows = spoils.rows(h, g.loot, true);
  assert.equal(rows.find(r => r.item === best).place, 'bag');
  assert.equal(rows.find(r => r.item === other).place, 'island');
  const saved = decode(JSON.stringify(withHold(crew, h))).heroes[0];
  assert.equal(saved.bag.length, BAG_SIZE);
  assert.deepEqual(saved.parcel, [stored]);
});

test('island review refuses stale selections, combat, defeats and departures', () => {
  const s = newAccount().heroes[0], it = makeItem(5, 2);
  s.finished = true;
  const live = { mode: 'play', s, paused: true, report: { result: 'clear' }, loot: [{ it }] };
  for (const change of [{ mode: 'title' }, { paused: false }, { leaving: true }, { report: { result: 'death' } },
    { s: { ...s, finished: false } }, { report: null }]) {
    const stale = { ...live, ...change };
    assert.deepEqual(islandItems(stale), []);
    assert.deepEqual(collectIslandItems(stale, [it]), []);
  }
  assert.deepEqual(collectIslandItems(live, [{ ...it }]), []);
  assert.equal(live.loot[0].it, it);
  assert.ok(!s.bag.includes(it));
});
