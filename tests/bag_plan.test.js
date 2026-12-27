import assert from 'node:assert/strict';
import test from 'node:test';
import { SETS, statsOf, makeItem, makeSignature, makeTrophy, scrapValue, raiseItem } from '../js/items.js';
import { suggestWear, gearPreview, wearSuggested, scrapQuote } from '../js/bag_plan.js';
import { fresh, newAccount, decode } from '../js/saves.js';
import { protectedItem } from '../js/inventory.js';
import { practiceKit } from '../js/practice.js';

const worth = (s, gear) => statsOf(gear, s.talents, s.lvl).worth;
function pair() {
  const s = fresh();
  const set = SETS.find(q => q.id === 'condemned');
  for (const piece of set.pieces.slice(1, 3)) {
    const item = makeItem(3, 2, null, null, piece);
    const old = { ...item, id: item.id + 1000, name: 'Old ' + piece.slot };
    delete old.set;
    s.gear[piece.slot] = old;
    s.bag.push({ ...item, fresh: 1 });
  }
  return s;
}

test('wear best considers a set threshold, respects the filter and applies only checked changes', () => {
  const s = pair(), start = structuredClone(s), [helm, chest] = s.bag;
  const old = s.gear.helm, oldChest = s.gear.chest;
  assert.deepEqual(suggestWear(s, [helm]), []);
  assert.deepEqual(suggestWear(s, [chest]), []);
  const moves = suggestWear(s, s.bag);
  assert.equal(moves.length, 2);
  const together = gearPreview(s, moves);
  assert.ok(worth(s, together) > worth(s, s.gear) * 1.01);
  assert.deepEqual(s, start);
  assert.equal(wearSuggested(s, moves.filter(m => m.it === helm)), true);
  assert.equal(s.gear.helm, helm);
  assert.equal(s.gear.chest, oldChest);
  assert.equal(helm.fresh, undefined);
  assert.deepEqual(s.bag, [old, chest]);
  assert.equal(chest.fresh, 1);
});

test('empty slots free space, bigger items fill existing slots and nothing duplicates', () => {
  const s = fresh(), old = s.gear.sword;
  const blade = makeItem(50, 2, 'sword'), hat = makeItem(10, 2, 'helm');
  s.bag = [hat, blade, makeSignature(10, 'widow')];
  const moves = suggestWear(s, s.bag);
  assert.equal(moves.length, 2);
  assert.equal(wearSuggested(s, moves), true);
  assert.equal(wearSuggested(s, moves), false);
  assert.equal(s.gear.sword, blade);
  assert.equal(s.gear.helm, hat);
  assert.equal(s.bag[0], old);
  assert.equal(s.bag.length, 2);
});

test('a stale slot or new protection rejects the entire selection, preserving every item', () => {
  for (const change of [
    s => { s.gear.helm.locked = true; },
    s => { s.bag[0].locked = true; },
    s => { s.gear.chest = makeTrophy(2, 'banquet'); },
    s => { s.gear.helm = makeSignature(3, 'doves'); },
    s => { s.bag.pop(); },
  ]) {
    const s = pair(), moves = suggestWear(s, s.bag);
    change(s);
    const before = structuredClone(s);
    assert.equal(gearPreview(s, moves), null);
    assert.equal(wearSuggested(s, moves), false);
    assert.deepEqual(s, before);
  }
  const s = pair(), moves = suggestWear(s, s.bag);
  assert.equal(wearSuggested(s, [moves[0], moves[0]]), false);
});

test('bulk scrap rechecks eligibility, common and rare thresholds, value and saved references', () => {
  const s = fresh();
  const worn = makeItem(30, 2, 'sword');
  const plain = makeItem(1, 0, 'sword'), rare = makeItem(1, 2, 'sword');
  worn.dmg = [999, 999];
  s.gear.sword = worn;
  s.bag = [plain, rare];
  assert.equal(scrapQuote(s, [plain], 2), scrapValue(plain));
  assert.equal(scrapQuote(s, [plain, rare], 2), null);
  assert.equal(scrapQuote(s, [plain, rare], 3), scrapValue(plain) + scrapValue(rare));
  assert.equal(scrapQuote(s, [plain, plain], 3), null);
  assert.equal(scrapQuote(s, [worn], 3), null);
  s.builds = [{ gear: { sword: rare.id } }];
  assert.equal(scrapQuote(s, [plain, rare], 3), null);
  plain.dmg = [5000, 5000];
  assert.equal(scrapQuote(s, [plain], 3), null);
  assert.equal(s.bag.length, 2);
});

test('a raised item keeps its investment flag across loads, and Practice keeps a boss rare', () => {
  const a = newAccount(), s = a.heroes[0], it = makeItem(2, 1, 'sword');
  s.bag.push(it);
  raiseItem(it, 5);
  const h = decode(JSON.stringify(a)).heroes[0];
  assert.ok(protectedItem(h, h.bag[0]));
  assert.equal(scrapQuote(h, h.bag, 2), null);
  const rare = makeSignature(2, 'pascal');
  h.gear.boots = rare;
  practiceKit(h, 'rare');
  assert.ok(h.bag.includes(rare));
});
