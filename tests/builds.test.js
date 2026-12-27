import test from 'node:test';
import assert from 'node:assert/strict';
import { decode, mergeAccount, newAccount } from '../js/saves.js';
import { BAG_SIZE, makeItem, SLOTS, starter, scrapValue } from '../js/items.js';
import { donors, inBuild, protectedItem, scrapBag } from '../js/inventory.js';
import { practiceCrew, practiceKit } from '../js/practice.js';
import { applyBuild, buildAt, buildName, forgetBuild, planBuild, rememberBuild, syncLeap, wearingBuild } from '../js/loadouts.js';

function fixture() {
  const crew = newAccount(), h = crew.heroes[0], c = crew.chart;
  c.fragments.push('verse');
  c.eclipses.push('verse');
  Object.assign(h, { lvl: 6, pts: 3, talents: { root: 1, c1: 1, c3: 1, c5: 1 },
    socket: { id: 'verse', skill: 'leap', eclipse: true }, mods: { leap: 'twice', whirl: 'grind', fissure: null } });
  h.gear.sword = makeItem(6, 2, 'sword');
  const b = rememberBuild(h, 0, 'Second Fall');
  return { h, c, b, crew };
}

test('saved builds share real gear, copy choices and only spend the saved points after levelling', () => {
  const { h, c, b } = fixture(), sword = h.gear.sword;
  assert.ok(wearingBuild(h, b));
  assert.deepEqual(b.gear, { sword: sword.id });
  assert.deepEqual(b.mods, { leap: 'twice', whirl: 'grind' });
  h.socket.eclipse = false;
  h.mods.leap = null;
  h.talents.t1 = 1;
  assert.equal(wearingBuild(h, b), false);
  h.lvl++;
  h.bag.push(sword);
  h.gear.sword = starter();
  sword.temper++;
  sword.fresh = true;
  const before = structuredClone(h);
  const preview = planBuild(h, c, b);
  assert.deepEqual(h, before);
  assert.equal(preview.change.gear.sword, sword);
  assert.equal(applyBuild(h, c, 0).reason, undefined);
  assert.equal(h.gear.sword, sword);
  assert.equal(sword.temper, 1);
  assert.ok(!sword.fresh);
  assert.equal(h.pts, 4);
  assert.equal(h.shards, before.shards);
  assert.deepEqual(h.mods, b.mods);
  assert.deepEqual(h.socket, b.socket);
  assert.notEqual(h.socket, b.socket);
  assert.notEqual(h.mods, b.mods);
  assert.ok(wearingBuild(h, b));
});

test('a full bag can restore a partial outfit, then retrieve the other pieces from the hold without cloning', () => {
  const { h, c } = fixture();
  h.bag = Array.from({ length: BAG_SIZE }, starter);
  const second = Object.fromEntries(Object.keys(SLOTS).map(slot => [slot, makeItem(4, 2, slot)]));
  h.parcel.push(h.gear.sword, starter());
  h.gear = second;
  rememberBuild(h, 2, 'Full suit');
  const inventory = () => [...Object.values(h.gear), ...h.bag, ...h.parcel];
  const owned = new Set(inventory());
  for (let i = 0; i < 5; i++) {
    assert.equal(applyBuild(h, c, 0).overflow, Object.keys(SLOTS).length);
    assert.equal(h.bag.length, BAG_SIZE);
    assert.equal(h.parcel.length, 1 + Object.keys(SLOTS).length);
    assert.deepEqual(Object.keys(h.gear), ['sword']);
    assert.equal(inventory().length, owned.size);
    assert.deepEqual(new Set(inventory()), owned);
    assert.equal(applyBuild(h, c, 2).overflow, 1);
    assert.equal(h.bag.length, BAG_SIZE);
    assert.equal(h.parcel.length, 2);
    assert.equal(inventory().length, owned.size);
    assert.deepEqual(new Set(inventory()), owned);
    for (const [key, it] of Object.entries(second)) assert.equal(h.gear[key], it);
  }
});

test('an old or ambiguous preset cannot move items, refund points or replace the working socket', () => {
  for (const change of [
    (h, c) => c.fragments.pop(), (h, c) => c.eclipses.pop(), h => { h.lvl = 1; },
    h => { h.talents = { root: 1 }; h.pts = 2; },
    h => { h.gear.sword = starter(); }, h => h.parcel.push({ ...h.gear.sword }),
  ]) {
    const { h, c } = fixture();
    change(h, c);
    const before = structuredClone(h);
    assert.ok(applyBuild(h, c, 0).reason);
    assert.ok(applyBuild(h, c, 7).reason);
    assert.deepEqual(h, before);
  }
});

test('replacing and forgetting release only the gear that no other build needs', () => {
  const { h } = fixture(), sword = h.gear.sword;
  rememberBuild(h, 2, 'Shared');
  h.gear.sword = makeItem(8, 2, 'sword');
  h.bag.push(sword);
  rememberBuild(h, 0, 'New');
  assert.ok(inBuild(h, sword));
  assert.ok(protectedItem(h, sword));
  assert.deepEqual(donors(h, h.gear.sword), []);
  assert.equal(scrapBag(h, [sword], scrapValue).value, 0);
  assert.ok(forgetBuild(h, 2));
  assert.ok(!forgetBuild(h, 2));
  assert.equal(inBuild(h, sword), false);
  assert.deepEqual(donors(h, h.gear.sword), [sword]);
  assert.equal(scrapBag(h, [sword], scrapValue).value, scrapValue(sword));
  assert.equal(h.bag.length, 0);
});

test('imports leave legacy characters alone, keep names safe and resolve items within each hero', () => {
  const legacy = newAccount(), { h, c, crew } = fixture();
  legacy.heroes[0].gear.sword.id = h.gear.sword.id;
  assert.equal(buildName('   <Sparrow>  & "Ash"   '), 'Sparrow and Ash');
  assert.equal(Array.from(buildName('⭐'.repeat(50))).length, 26);
  rememberBuild(h, 1, '');
  assert.equal(buildAt(h, 1).name, 'Build 2');
  assert.equal(rememberBuild(h, 3, 'Too many'), false);
  const merged = decode(JSON.stringify(mergeAccount(decode(JSON.stringify(legacy)), decode(JSON.stringify(crew)))));
  assert.equal(merged.heroes[0].builds, undefined);
  assert.deepEqual(merged.heroes[1], h);
  const target = merged.heroes[1];
  assert.equal(applyBuild(target, c, 0).change.gear.sword, target.gear.sword);
  assert.notEqual(target.gear.sword, merged.heroes[0].gear.sword);
});

test('malformed preset data cannot sneak unknown stars, powers, fragments or unsafe names into a save', () => {
  const { crew, h, b } = fixture();
  for (const bad of [{ index: -1 }, { index: 3 }, { name: ' ' }, { name: '<img>' }, { gear: {} },
    { gear: { sword: '1' } }, { gear: { sword: 1, tail: 2 } }, { stars: ['c3'] }, { stars: ['c1', 'c1'] },
    { stars: ['root'] }, { stars: ['unknown'] }, { mods: { leap: 'grind' } },
    { socket: { ...b.socket, skill: 'whirl' } }, { socket: { ...b.socket, eclipse: 1 } }]) {
    h.builds = [{ ...b, ...bad }];
    assert.throws(() => decode(JSON.stringify(crew)), /readable/);
  }
  h.builds = [b, b];
  assert.throws(() => decode(JSON.stringify(crew)), /readable/);
});

test('switching Leap forms never refreshes a spent charge', () => {
  const p = { cds: { night: 12, leap: 3 }, leaps: 2 };
  syncLeap(p, 'crater', 'twice', 5);
  assert.equal(p.leaps, 0);
  assert.equal(p.leapT, 2);
  p.leapT += 0.5;
  syncLeap(p, 'twice', 'hunt', 5);
  assert.deepEqual(p.cds, { night: 12, leap: 2.5 });
  p.cds.leap = 0;
  p.leaps = 1;
  syncLeap(p, 'hunt', 'twice', 5);
  assert.equal(p.leaps, 1);
  syncLeap(p, 'twice', 'twice', 5);
  assert.equal(p.leapT, 2.5);
  p.leaps = 0;
  p.leapT = 0;
  syncLeap(p, 'twice', null, 4);
  assert.equal(p.cds.leap, 4);
});

test('Practice can generate another outfit without losing locked items or a comparison build', () => {
  const { account: { heroes: [h], chart } } = practiceCrew('pascal');
  practiceKit(h, 'rare');
  const original = h.gear.sword;
  rememberBuild(h, 0, 'Baseline');
  practiceKit(h, 'storm');
  const locked = h.gear.helm;
  locked.locked = true;
  practiceKit(h, 'rare');
  assert.ok(h.bag.includes(original));
  assert.ok(h.bag.includes(locked));
  applyBuild(h, chart, 0);
  assert.equal(h.gear.sword, original);
  assert.ok(locked.locked);
});
