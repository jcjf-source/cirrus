import test from 'node:test';
import assert from 'node:assert/strict';
import { newAccount, decode } from '../js/saves.js';
import { makeItem, makeTrophy, makeSignature, MYTHICS, SETS, scrapValue, affixRange, rerollAffix } from '../js/items.js';
import { bagMatches, manualOnly, protectedItem, scrapBag, donors, graftQuote, graft, canGraft } from '../js/inventory.js';

function fixture() {
  const a = newAccount(), h = a.heroes[0];
  const receiver = makeItem(5, 2, 'sword'), source = makeItem(28, 2, 'sword');
  receiver.st = { dmg: 4, echo: 0.05, crit: 0.03, aspd: 0.07 };
  receiver.myth = 'verdict';
  source.st = { dmg: affixRange('dmg', source.il)[1], echo: 0.06, bleedc: affixRange('bleedc', source.il)[1] };
  h.bag.push(receiver, source);
  h.shards = 500;
  return { a, h, receiver, source };
}

test('Graft scales the affix to the receiver, consumes one spare and preserves imprint and other stats', () => {
  for (const wear of [true, false]) {
    const { a, h, receiver, source } = fixture();
    if (wear) h.gear.sword = h.bag.shift();
    const prior = structuredClone(receiver), shards = h.shards;
    const quote = graftQuote(h, receiver, source, 'dmg', 'dmg');
    assert.equal(quote.st.dmg, affixRange('dmg', 5)[1]);
    assert.ok(quote.st.dmg < source.st.dmg);
    assert.deepEqual(receiver, prior);
    assert.equal(h.shards, shards);
    assert.equal(graft(h, receiver, source, 'dmg', 'dmg'), true);
    assert.deepEqual(receiver, { ...prior, st: quote.st, graft: true });
    assert.equal(h.shards, shards - quote.cost);
    assert.ok(!h.bag.includes(source));
    assert.ok(!canGraft(receiver));
    assert.deepEqual(decode(JSON.stringify(a)), a);
    rerollAffix(receiver, 'echo');
    assert.ok(!canGraft(receiver));
  }
});

test('a transfer can change an affix type but never duplicate a line or spend twice', () => {
  const { h, receiver, source } = fixture();
  const old = structuredClone(h);
  assert.equal(graft(h, receiver, source, 'echo', 'dmg'), false);
  assert.equal(graft(h, receiver, source, 'bad', 'dmg'), false);
  assert.equal(graft(h, receiver, source, 'dmg', 'bad'), false);
  assert.equal(graft(h, receiver, receiver, 'dmg', 'dmg'), false);
  assert.deepEqual(h, old);
  assert.equal(graft(h, receiver, source, 'crit', 'bleedc'), true);
  assert.equal(receiver.st.bleedc, affixRange('bleedc', receiver.il)[1]);
  assert.ok(!('crit' in receiver.st));
  assert.equal(graft(h, receiver, source, 'dmg', 'dmg'), false);
  assert.equal(Object.keys(receiver.st).length, 4);
});

test('protected and incompatible donors cannot be consumed, even after an old preview', () => {
  const { h, receiver, source } = fixture();
  const forbidden = [makeTrophy(8, 'pascal'), makeSignature(5, 'gleaner'), makeItem(3, 2, 'chest'),
    makeItem(3, 3, 'sword'), makeItem(3, 2, null, null, SETS[0].pieces[0]), makeItem(3, 1, 'sword'),
    { ...source, myth: 'horizon' }, { ...source, locked: true }, { ...source, graft: true }];
  h.bag.push(...forbidden);
  assert.deepEqual(donors(h, receiver), [source]);
  assert.ok(graftQuote(h, receiver, source, 'dmg', 'dmg'));
  source.locked = true;
  for (const q of [...forbidden, source]) assert.equal(graft(h, receiver, q, 'dmg', 'dmg'), false);
  delete source.locked;
  h.shards = 0;
  assert.equal(graft(h, receiver, source, 'dmg', 'dmg'), false);
  assert.ok(h.bag.includes(source));
  assert.equal(receiver.st.dmg, 4);
  h.builds = [{ gear: { sword: source.id } }];
  assert.deepEqual(donors(h, receiver), []);
  assert.equal(scrapBag(h, [source], scrapValue).value, 0);
});

test('filters respect slot, rarity and upgrade status. Locked items survive salvage and mythics still teach powers', () => {
  const { h, receiver, source } = fixture();
  const sig = makeSignature(6, 'widow'), trophy = makeTrophy(4, 'guest');
  const mythic = makeItem(4, 3, null, MYTHICS[2]);
  h.bag.push(sig, trophy, mythic);
  assert.ok(bagMatches(h, sig, 'gloves', 'signature', false));
  assert.ok(!bagMatches(h, sig, 'boots', 'signature', true));
  assert.ok(!bagMatches(h, receiver, '', 'rare', false));
  assert.ok(bagMatches(h, receiver, '', 'myth', false));
  assert.ok(!bagMatches(h, source, '', 'scrap', true));
  assert.ok(bagMatches(h, source, '', 'scrap', false));
  source.locked = true;
  for (const item of [sig, trophy, source]) assert.ok(manualOnly(item));
  for (const item of [sig, trophy, source, receiver, mythic, { temper: 1 }, { recut: 1 }]) assert.ok(protectedItem(h, item));
  const shards = h.shards;
  assert.deepEqual(scrapBag(h, [source, mythic, mythic], scrapValue), { learned: mythic.myth, value: scrapValue(mythic) });
  assert.equal(h.shards, shards + scrapValue(mythic));
  assert.ok(h.codex[mythic.myth] && h.bag.includes(source));
});
