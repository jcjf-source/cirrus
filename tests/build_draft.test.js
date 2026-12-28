import test from 'node:test';
import assert from 'node:assert/strict';
import { decode, newAccount } from '../js/saves.js';
import { BAG_SIZE, makeItem, statsOf, SLOTS } from '../js/items.js';
import { inBuild, scrapBag } from '../js/inventory.js';
import { applyBuild, buildAt, forgetBuild, rememberBuild } from '../js/loadouts.js';
import { canStage, draftChoices, draftGear, draftStats, draftView, gearIndex, saveDrafts, stagePiece } from '../js/build_draft.js';

function fixture() {
  const crew = newAccount(), h = crew.heroes[0];
  const outfit = level => Object.fromEntries(Object.keys(SLOTS).map(slot => [slot, makeItem(level, 2, slot)]));
  const old = outfit(12), worn = outfit(21), loot = outfit(30);
  h.gear = old;
  h.lvl = 20;
  h.talents = { root: 1, c1: 1, c2: 1, c4: 1 };
  h.mods = { leap: 'twice' };
  h.pts = 17;
  const first = rememberBuild(h, 1, 'Earliest');
  h.gear = worn;
  h.talents = { root: 1, t1: 1 };
  h.pts = 19;
  h.parcel = [...Object.values(old), ...Object.values(loot)];
  h.bag = Array.from({ length: BAG_SIZE }, () => makeItem(10, 2, 'sword'));
  h.bag[0].locked = true;
  h.bag[0].fresh = 1;
  loot.gloves.fresh = 1;
  const second = rememberBuild(h, 5, 'Latest');
  return { h, crew, first, second, old, worn, loot };
}

test('edit multiple slots directly from worn, bag and hold without dressing, moving or copying items', () => {
  const { h, crew, first, second, old, worn, loot } = fixture();
  const before = structuredClone(h), state = { ...h };
  const d = draftGear(gearIndex(h), first);
  assert.deepEqual(d.original, old);
  assert.deepEqual(draftView(d), { gear: old, changes: 0, unresolved: {} });
  assert.deepEqual(draftStats(d, old), statsOf(old, { root: 1, c1: 1, c2: 1, c4: 1 }, h.lvl));
  assert.equal(stagePiece(d, 'sword', null), false);
  assert.equal(stagePiece(d, 'ring', worn.helm), false);
  assert.equal(stagePiece(d, 'cape', null), false);
  assert.ok(stagePiece(d, 'sword', h.bag[0]));
  assert.ok(stagePiece(d, 'gloves', loot.gloves));
  assert.ok(stagePiece(d, 'chest', worn.chest));
  assert.ok(stagePiece(d, 'ring', null));
  assert.ok(stagePiece(d, 'amulet', loot.amulet));
  assert.ok(stagePiece(d, 'amulet', old.amulet));
  const view = draftView(d);
  assert.equal(view.changes, 4);
  assert.equal(view.gear.sword, h.bag[0]);
  assert.equal(view.gear.ring, undefined);
  assert.deepEqual(h, before);
  const rows = draftChoices(d, 'sword');
  assert.equal(rows[0].it, h.bag[0]);
  assert.equal(rows[0].gain, 1);
  assert.ok(rows.some(r => r.place === 'worn' && r.it === worn.sword));
  assert.equal(rows.length, BAG_SIZE + 3);
  assert.ok(saveDrafts(h, [d]));
  assert.equal(saveDrafts(h, [d]), false);
  for (const k of ['talents', 'gear', 'bag', 'parcel', 'mods', 'socket']) assert.equal(h[k], state[k]);
  before.builds[0].gear = { ...first.gear };
  assert.deepEqual(h, before);
  assert.deepEqual(second.gear, before.builds[1].gear);
  assert.ok(h.bag[0].locked && h.bag[0].fresh && loot.gloves.fresh);
  assert.ok(inBuild(h, loot.gloves));
  assert.ok(!inBuild(h, old.gloves));
  const restored = decode(JSON.stringify(crew)).heroes[0];
  assert.deepEqual(restored.builds, h.builds);
  const pieces = new Set([...Object.values(h.gear), ...h.bag, ...h.parcel]);
  assert.ok(applyBuild(h, crew.chart, 1).change);
  assert.equal(h.gear.gloves, loot.gloves);
  assert.equal(h.gear.chest, worn.chest);
  assert.equal(h.gear.ring, undefined);
  assert.deepEqual(new Set([...Object.values(h.gear), ...h.bag, ...h.parcel]), pieces);
});

test('a find shared between several books stays protected until the last reference is gone', () => {
  const { h, first, second } = fixture();
  const it = h.bag[1], index = gearIndex(h), drafts = [first, second].map(b => draftGear(index, b));
  for (const d of drafts) assert.ok(stagePiece(d, 'sword', it));
  assert.ok(saveDrafts(h, drafts));
  for (const d of drafts) assert.equal(d.build.gear.sword, it.id);
  for (const b of [first, second]) {
    assert.equal(scrapBag(h, [it], () => 42).value, 0);
    forgetBuild(h, b.index);
  }
  assert.equal(scrapBag(h, [it], () => 42).value, 42);
});

test('repair several missing or ambiguous pieces in one go, including removal of a lost ring', () => {
  const { h, first, old, loot, worn } = fixture();
  h.parcel.push({ ...old.sword });
  h.parcel = h.parcel.filter(it => it !== old.ring && it !== old.boots);
  const index = gearIndex(h), d = draftGear(index, first);
  assert.deepEqual(d.issues, { sword: 'Duplicate number', ring: 'Missing', boots: 'Missing' });
  assert.ok(!canStage(index, old.sword));
  assert.ok(!draftChoices(d, 'sword').some(r => r.it.id === old.sword.id));
  assert.equal(stagePiece(d, 'sword', old.sword), false);
  assert.equal(stagePiece(d, 'sword', { ...worn.sword }), false);
  assert.ok(stagePiece(d, 'sword', loot.sword));
  assert.ok(stagePiece(d, 'ring', null));
  assert.equal(saveDrafts(h, [d]), false);
  assert.equal(first.gear.sword, old.sword.id);
  assert.ok(stagePiece(d, 'boots', worn.boots));
  assert.deepEqual(draftView(d).unresolved, {});
  assert.ok(saveDrafts(h, [d]));
  assert.equal(first.gear.sword, loot.sword.id);
  assert.equal(first.gear.boots, worn.boots.id);
  assert.ok(!Object.hasOwn(first.gear, 'ring'));
  assert.ok(!inBuild(h, old.sword));
  const empty = draftGear(index, first);
  assert.ok(stagePiece(empty, 'ring', null));
  assert.equal(draftView(empty).changes, 0);
  assert.equal(saveDrafts(h, [empty]), false);
});

test('an item number can be shared by different slots, but never resolve another hero or object', () => {
  const { h, first, loot } = fixture();
  loot.boots.id = loot.sword.id;
  const stock = gearIndex(h), d = draftGear(stock, first);
  assert.ok(stagePiece(d, 'boots', loot.boots));
  assert.ok(stagePiece(d, 'sword', loot.sword));
  assert.equal(saveDrafts({ ...h }, [d]), false);
  assert.equal(saveDrafts(h, [d, d]), false);
  assert.ok(saveDrafts(h, [d]));
  assert.equal(first.gear.boots, first.gear.sword);
});

test('a stale multi-build edit is rejected in full, even when a replacement reuses an item number', () => {
  for (const change of [
    ({ h, loot }) => { h.parcel[h.parcel.indexOf(loot.sword)] = { ...loot.sword }; },
    ({ h, loot }) => h.parcel.push({ ...loot.sword }),
    ({ h, worn }) => { h.gear.helm = { ...worn.helm }; },
    ({ loot }) => { loot.sword.id++; },
    ({ h, second }) => forgetBuild(h, second.index),
    ({ h, second }) => rememberBuild(h, second.index, second.name),
    ({ second }) => { delete second.gear.helm; },
  ]) {
    const data = fixture(), { h, first, second, loot } = data;
    const index = gearIndex(h), a = draftGear(index, first), b = draftGear(index, second);
    assert.ok(stagePiece(a, 'gloves', loot.gloves));
    assert.ok(stagePiece(b, 'sword', loot.sword));
    change(data);
    const before = structuredClone(h);
    assert.equal(saveDrafts(h, [a, b]), false);
    assert.deepEqual(h, before);
    assert.equal(buildAt(h, first.index), first);
  }
});
