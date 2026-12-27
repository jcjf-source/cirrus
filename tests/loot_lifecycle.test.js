// A returning crew plays every early boss repeatedly, crosses several full
// bags and reloads with gear still falling. Track individual objects by their
// original item IDs so an accidental duplicate cannot hide a lost reward.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Campaign } from '../js/campaign.js';
import { DropTable } from '../js/drop_table.js';
import { REGIONS, voyage } from '../js/atlas.js';
import { makeItem, BAG_SIZE, scrapValue } from '../js/items.js';
import { claimItems, deliverDrops, pickedUp, reserveDrop, withHold } from '../js/hold.js';
import { protectedItem, scrapBag } from '../js/inventory.js';
import { rememberBuild, applyBuild, planBuild } from '../js/loadouts.js';
import { suggestWear, wearSuggested } from '../js/bag_plan.js';
import { SAVE, decode } from '../js/saves.js';
import { CrewStore } from '../js/save_store.js';

const owned = h => [...Object.values(h.gear), ...h.bag, ...h.parcel];
const raw = readFileSync(new URL('./playtest-v2.json', import.meta.url), 'utf8');
const courts = [...REGIONS.shelf, ...REGIONS.orchards].filter(n => n.boss);
class Session extends Campaign(DropTable(class {})) {
  p = { dead: false };
  ui = { toast() {} };
  after() {}
  reload() {
    this.account = this.store.open();
    this.s = this.account.heroes[this.account.active];
  }
  save() {
    assert.equal(this.store.save(withHold(this.account, this.s)), '');
  }
  take(item) {
    pickedUp(this.s, item);
    this.s.bag.push(item);
  }
  reward(item) {
    this.expected.add(item.id);
    super.reward(item);
  }
}

test('the v2 playtest crew keeps exactly its earned items through 70 rematches, pickups, reloads, scrap and build swaps', t => {
  let seed = 20261227;
  t.mock.method(Math, 'random', () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296));
  const memory = new Map([[SAVE, raw]]);
  const g = new Session();
  g.store = new CrewStore({ getItem: k => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) });
  g.reload();
  const original = owned(g.s).map(it => it.id);
  const originalGear = Object.values(g.s.gear).map(it => it.id);
  assert.ok(rememberBuild(g.s, 0, 'Arrival'));
  for (const it of g.s.bag) it.locked = true;
  while (g.s.bag.length < BAG_SIZE) g.take(makeItem(1, 0, 'sword'));
  g.expected = new Set(owned(g.s).map(it => it.id));
  let wins = 0, reserved = 0, collected = 0, salvaged = 0, held = 0;
  const check = hero => {
    const ids = owned(hero).map(it => it.id);
    assert.equal(ids.length, g.expected.size, 'wrong total at win ' + wins);
    assert.deepEqual(new Set(ids), g.expected);
    assert.ok(original.every(id => g.expected.has(id)));
    assert.ok(hero.bag.length <= BAG_SIZE);
    for (const b of hero.builds) assert.ok(planBuild(hero, g.conquest, b).change, b.name);
  };
  for (const mode of ['relight', 'carry', 'carry', 'revived', 'carry', 'carry', 'carry']) {
    for (const node of courts) {
      const h = g.s, leg = voyage(g.conquest, h, node, 0, mode !== 'carry', 100 + wins);
      Object.assign(h, leg, { finished: false, trophyLost: mode === 'revived' });
      const special = g.onClear();
      if (special && h.parcel.includes(special)) held++;
      for (const it of g.bossDrops(special)) {
        const kept = reserveDrop(h, it);
        if (kept) reserved++;
        if (h.bag.length < BAG_SIZE && (!kept || wins % 3 === 0)) {
          g.take(it);
          g.expected.add(it.id);
          if (kept) collected++;
        } else if (kept) g.expected.add(it.id);
      }
      // Alternate a normal departure and reloading straight from a
      // mid-drop save, before the ship has collected anything.
      if (wins++ % 2) deliverDrops(h);
      g.save();
      check(decode(memory.get(SAVE)).heroes[0]);
      g.reload();
      const s = g.s;
      const moves = suggestWear(s, s.bag);
      if (moves.length) assert.ok(wearSuggested(s, moves));
      if (wins % 6 === 1) assert.ok(rememberBuild(s, 1, 'Upgrades'));
      if (wins % 5 === 0) assert.ok(applyBuild(s, g.conquest, wins % 2).change);
      const spare = s.bag.filter(it => !protectedItem(s, it)).slice(0, 4);
      const amount = spare.reduce((sum, it) => sum + scrapValue(it), 0);
      assert.equal(scrapBag(s, spare, scrapValue).value, amount);
      for (const it of spare) g.expected.delete(it.id);
      salvaged += spare.length;
      claimItems(s, s.parcel.slice(0, 2));
      check(s);
      g.save();
    }
  }
  assert.equal(wins, 70);
  assert.ok(reserved > 0 && collected > 0 && salvaged > 0 && held > 0);
  assert.deepEqual(g.store.backup().account, decode(raw));
  g.reload();
  const s = g.s;
  assert.ok(applyBuild(s, g.conquest, 0).change);
  assert.deepEqual(Object.values(s.gear).map(it => it.id), originalGear);
  check(s);
  for (const { boss } of courts) {
    assert.ok(owned(s).some(it => it.signature === boss));
    assert.ok(owned(s).some(it => it.trophy?.boss === boss));
  }
});
