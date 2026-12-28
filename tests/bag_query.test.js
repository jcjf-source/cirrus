import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeItem, makeSignature, makeTrophy, SETS } from '../js/items.js';
import { matchingItems, sortedBag } from '../js/bag_query.js';

test('search combines boss, skill, stat, set and slot words with the existing filters', () => {
  const carry = makeSignature(7, 'pascal'), trophy = makeTrophy(9, 'guest');
  const set = makeItem(8, 2, null, null, SETS[0].pieces[0]);
  const boots = makeItem(4, 1, 'boots');
  boots.st = { bleedc: 0.1 };
  carry.fresh = 1;
  const h = { bag: [carry, trophy, set, boots] };
  const values = new Map(h.bag.map(it => [it, it === carry ? 1.25 : 1]));
  const find = (search, view, slot) => matchingItems(h, h.bag, { search, view, slot }, values);
  assert.deepEqual(find('  LÉAP   Pascal  ', 'upgrade', 'boots'), [carry]);
  assert.deepEqual(find('pascal', 'fresh', 'sword'), []);
  assert.deepEqual(find('the Other guest', 'trophy'), [trophy]);
  assert.deepEqual(find("man's answer eclipse"), [set]);
  assert.deepEqual(find('bleed', 'all', 'boots').filter(it => it !== carry), [boots]);
  assert.deepEqual(find('   '), h.bag);
  assert.deepEqual(find('<img onerror=.*>'), []);
  assert.deepEqual(find('['), []);
});

test('a search index follows item identity and refreshes on the next stock snapshot', () => {
  const a = makeItem(21, 3, 'sword'), b = { ...a, locked: true };
  const h = { bag: [a, b] }, descriptions = new Map();
  const find = search => matchingItems(h, h.bag, { search, descriptions });
  assert.deepEqual(find(''), h.bag);
  assert.equal(descriptions.size, 0);
  assert.deepEqual(find('locked'), [b]);
  assert.equal(descriptions.size, 2);
  assert.deepEqual(find('greatsword locked'), [b]);
  assert.deepEqual(find('wanted'), []);
  descriptions.clear();
  delete b.locked;
  h.wanted = { piece: 'myth.' + a.myth, slot: 'sword', rarity: 3, stats: [], minimum: 0, needed: 0 };
  assert.deepEqual(find('locked'), []);
  assert.deepEqual(find('wanted'), h.bag);
});

test('bag sorting is stable and never reorders stored items or mutates the filtered list', () => {
  const high = { rarity: 1, il: 12, slot: 'helm' };
  const fresh = { rarity: 0, il: 4, slot: 'sword', fresh: true };
  const set = { rarity: 2, il: 9, set: 'storm', slot: 'gloves' };
  const tie = { ...high };
  const bag = Object.freeze([high, fresh, set, tie]);
  const weights = new Map([[high, 1.8], [fresh, 1.1], [set, 0.99], [tie, 1.9]]);
  assert.deepEqual(sortedBag(bag, 'fresh'), [fresh, set, high, tie]);
  assert.equal(sortedBag(bag, 'level')[0], high);
  assert.equal(sortedBag(bag, 'rarity')[0], set);
  assert.equal(sortedBag(bag, 'slot')[0], fresh);
  assert.deepEqual(sortedBag(bag, 'gain', weights), [tie, high, fresh, set]);
  assert.equal(bag[0], high);
});
