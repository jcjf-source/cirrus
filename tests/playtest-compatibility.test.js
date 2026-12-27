// A synthetic crew exported with Characters → Export crew on 26 Dec 2026.
// Keep this snapshot independent of the current generators. If the save
// format changes, exercise the migration against these same original bytes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decode, loadAccount, mergeAccount, newAccount } from '../js/saves.js';
import { baseName, itemLines, statsOf, MYTHICS, SETS } from '../js/items.js';

const raw = readFileSync(new URL('./playtest-v2.json', import.meta.url), 'utf8');
const snapshot = JSON.parse(raw);
const fromStorage = () => loadAccount({ getItem: key => key === 'cirrus.save.v2' ? raw : null });

test('the two-realm playtest crew survives browser load, export and Import copy', () => {
  const loaded = fromStorage();
  // Everything she owns is untouched. Only the sky over the Orchards has changed since.
  assert.equal(snapshot.heroes[0].pal, 'dawn');
  const original = { ...snapshot.heroes[0], pal: 'porcelain' };
  assert.equal(loaded.active, snapshot.active);
  assert.deepEqual(loaded.chart, snapshot.chart);
  assert.deepEqual(loaded.heroes[0], original);
  assert.deepEqual(decode(JSON.stringify(loaded)), loaded);

  const current = newAccount(), existing = structuredClone(current.heroes);
  const merged = mergeAccount(current, decode(raw));
  assert.deepEqual(merged.heroes.slice(0, existing.length), existing);
  assert.deepEqual(merged.heroes[merged.active], original);
  assert.deepEqual(merged.chart, snapshot.chart);
  assert.deepEqual(decode(JSON.stringify(merged)), merged);

  const hero = loaded.heroes[0], stats = statsOf(hero.gear, hero.talents, hero.lvl);
  assert.ok(Number.isFinite(stats.dps) && stats.life > 0 && stats.myth.daybreak);
  assert.equal(hero.gear.sword.trophy.roll, 35);
  assert.equal(hero.parcel[0].trophy.roll, 22);
  for (const item of [...Object.values(hero.gear), ...hero.bag, ...hero.parcel]) {
    assert.ok(itemLines(item).length > 0, item.name);
  }
});

test('playtest base indexes and power IDs still resolve to the same equipment', () => {
  const expected = {
    sword: ['Arena Slab', 'Crescent Reaver', 'Thorned Flamberge', 'Bellringer', 'Headsman’s Argument', 'Moonhook'],
    helm: ['Horned Circlet', 'Dusk Visor', 'Laurel of Iron', 'Crow Hood', 'Weeping Mask'],
    chest: ['Pit Harness', 'Raven Cuirass', 'Nightweave Plate', 'Coat of Nails', 'Gilded Cage'],
    gloves: ['Grip Wraps', 'Iron Fists', 'Shade Gauntlets', 'Hook Mitts', 'Surgeon’s Gloves'],
    boots: ['Sand Treads', 'Cloudstep Boots', 'Dusk Greaves', 'Runaway’s Soles', 'Gravedigger Boots'],
    amulet: ['Black Pearl', 'Moon Locket', 'Broken Halo', 'Saint’s Tooth', 'Hourglass Pin'],
    ring: ['Onyx Band', 'Oath Ring', 'Signet of Dusk', 'Widow’s Band', 'Juror’s Thumb Ring'],
  };
  for (const [slot, names] of Object.entries(expected)) {
    names.forEach((name, base) => assert.equal(baseName({ slot, base }), name));
  }
  const powers = {
    sword: 'daybreak horizon verdict hunger', helm: 'crown soloist gifts', chest: 'husk martyr still',
    gloves: 'grasp applause catcher', boots: 'wing tread blink', amulet: 'heart moon debt hourglass', ring: 'plague wager oath',
  };
  for (const [slot, ids] of Object.entries(powers)) for (const id of ids.split(' ')) {
    assert.equal(MYTHICS.find(p => p.id === id)?.slot, slot, id);
  }
  for (const id of ['condemned', 'storm', 'vigil', 'butcher']) assert.ok(SETS.some(set => set.id === id), id);
});

test('the original trophy rolls from all ten courts can still be imported', () => {
  // A future change to the drop range must still allow items earned earlier.
  const targets = [
    ['pascal', 'sword', 0, 26, 38], ['doves', 'gloves', 0, 13, 19],
    ['parasol', 'helm', 1, 8, 12], ['guest', 'boots', 1, 30, 45],
    ['aurelienne', 'sword', 1, 30, 46], ['widow', 'sword', 2, 8, 12],
    ['pippin', 'ring', 1, 15, 22], ['gleaner', 'gloves', 4, 34, 50],
    ['banquet', 'chest', 3, 30, 46], ['stag', 'helm', 0, 26, 38],
  ];
  const crew = structuredClone(snapshot), hero = crew.heroes[0];
  hero.parcel = [];
  for (const [boss, slot, base, min, max] of targets) for (let roll = min; roll <= max; roll++) {
    const item = { slot, base, name: baseName({ slot, base }), id: 1000 + hero.parcel.length,
      rarity: 2, il: 10, temper: 0, st: {}, trophy: { boss, roll } };
    if (slot === 'sword') item.dmg = [21, 33];
    hero.parcel.push(item);
  }
  assert.deepEqual(decode(JSON.stringify(crew)).heroes[0].parcel, hero.parcel);
});
