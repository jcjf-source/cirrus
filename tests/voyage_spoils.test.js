import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../js/saves.js';
import { makeItem, scrapValue } from '../js/items.js';
import { claimItems, deliverDrops, pickedUp, reserveDrop } from '../js/hold.js';
import { reportData, startReport } from '../js/combat_report.js';
import { VoyageSpoils, storedFinds } from '../js/voyage_spoils.js';

test('manage only this voyage’s stored finds, even with repeated IDs across reports', () => {
  const h = fresh(), first = new VoyageSpoils(), second = new VoyageSpoils();
  const item = makeItem(12, 3), old = structuredClone(item), lost = structuredClone(item);
  const held = structuredClone(item), worn = structuredClone(h.gear.sword);
  first.note(old, 'taken');
  for (const it of [item, held, worn]) second.note(it, 'taken');
  second.note(lost);
  h.gear.sword = worn;
  h.bag = [item, old];
  h.parcel = [held];
  const finds = () => storedFinds(second.rows(h, [{ it: lost }], true));
  assert.deepEqual([...finds()], [item, held]);
  assert.ok(!finds().has(old));
  assert.ok(!finds().has(worn));
  assert.ok(!finds().has(lost));
  h.parcel = [h.bag.shift()];
  assert.deepEqual([...finds()], [item]);
  assert.ok(storedFinds(first.rows(h, [], false)).has(old));
  h.parcel[0] = structuredClone(item);
  assert.equal(finds().size, 0);
});

test('a delayed, retossed and finally collected drop counts exactly once', () => {
  const hero = fresh(), it = makeItem(4, 2, 'sword'), spoils = new VoyageSpoils();
  const before = JSON.stringify(hero);
  const places = (floor = [], current = true) => spoils.rows(hero, floor, current).map(row => row.place);
  spoils.note(it);
  assert.deepEqual(places(), ['island']);
  spoils.note(it);
  spoils.note(it);
  assert.deepEqual(places([{ it }, { it: { coin: 1 } }]), ['island']);
  assert.equal(JSON.stringify(hero), before);
  spoils.note(it, 'taken');
  hero.bag.push(it);
  assert.deepEqual(places(), ['bag']);
  hero.gear.sword = hero.bag.pop();
  it.il = 11;
  assert.deepEqual(places(), ['worn']);
  const [row] = spoils.rows(hero, [], false);
  assert.equal(row.item, it);
  assert.equal(row.drop.il, 4);
  assert.equal(row.drop.st, undefined);
  delete hero.gear.sword;
  assert.deepEqual(places(), ['gone']);
});

test('hold deliveries, claimed rewards and missed drops resolve against the current inventory', () => {
  const hero = fresh(), spoils = new VoyageSpoils();
  const held = makeItem(4, 3), bag = makeItem(3, 3), reward = makeItem(6, 2), lost = makeItem(5, 1);
  for (const it of [held, bag, lost]) {
    spoils.note(it);
    reserveDrop(hero, it);
  }
  pickedUp(hero, bag);
  spoils.note(bag, 'taken');
  hero.bag.push(bag);
  spoils.note(reward, 'reward');
  hero.parcel.push(reward);
  deliverDrops(hero);
  const places = () => spoils.rows(hero, [], false).map(row => row.place);
  assert.deepEqual(places(), ['hold', 'bag', 'left', 'hold']);
  assert.deepEqual(claimItems(hero, [held]), [held]);
  assert.deepEqual(places(), ['bag', 'bag', 'left', 'hold']);
  assert.ok(spoils.items.get(reward.id).reward);
});

test('a repeated legacy id never redirects inspect links to other gear or merges identical drops', () => {
  const hero = fresh(), spoils = new VoyageSpoils(), next = new VoyageSpoils();
  const worn = hero.gear.sword, bag = { ...worn }, held = { ...worn };
  const helm = { ...makeItem(5, 2, 'helm'), id: worn.id };
  const floor = { ...worn }, other = { ...worn };
  hero.bag.push(bag);
  hero.parcel.push(held, helm);
  const before = JSON.stringify(hero);
  for (const it of [bag, held, helm, floor]) spoils.note(it, 'taken');
  spoils.note(held);
  next.note(other);
  const rows = () => spoils.rows(hero, [{ it: floor }, { it: other }], true);
  assert.equal(spoils.items.size, 4);
  assert.deepEqual(rows().map(row => row.place), ['bag', 'hold', 'hold', 'island']);
  rows().forEach((row, i) => assert.equal(row.item, [bag, held, helm, floor][i]));
  assert.equal(next.rows(hero, [{ it: floor }, { it: other }], true)[0].item, other);
  assert.equal(JSON.stringify(hero), before);
  claimItems(hero, [held]);
  hero.bag.splice(hero.bag.indexOf(bag), 1);
  const [gone, claimed, inHold] = rows();
  assert.equal(gone.place, 'gone');
  assert.equal(gone.item, undefined);
  assert.equal(claimed.item, held);
  assert.equal(claimed.place, 'bag');
  assert.equal(inHold.item, helm);
});

test('a checkpoint cannot duplicate an item that was already on the ground', () => {
  const hero = fresh(), first = new VoyageSpoils(), next = new VoyageSpoils();
  const it = makeItem(4, 0), value = scrapValue(it);
  first.note(it);
  next.note(it);
  next.collect(it, value);
  next.collect({ coin: 15 }, 15);
  assert.equal(first.rows(hero, [], false)[0].place, 'scrap');
  assert.equal(first.items.get(it.id).scrap, value);
  assert.equal(first.shards, 0);
  assert.equal(next.shards, 15 + value);
  assert.equal(next.items.size, 0);
});

test('the local item history is absent from crew saves and report exports', () => {
  const g = { s: fresh(), threat: 0, node: { name: 'Halcyon Steps' } };
  const before = JSON.stringify(g.s);
  startReport(g);
  const it = makeItem(6, 2);
  g.report.spoils.note(it, 'reward');
  g.report.spoils.note(it, 'taken');
  assert.equal(g.report.spoils.items.size, 1);
  assert.equal(JSON.stringify(g.s), before);
  assert.ok(!('spoils' in reportData(g.report)));
  assert.ok(!JSON.stringify(reportData(g.report)).includes(String(it.id)));
});
