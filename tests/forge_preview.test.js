import test from 'node:test';
import assert from 'node:assert/strict';
import { newAccount } from '../js/saves.js';
import { TEMPER_MAX, referenceRare, statsOf, temperMul } from '../js/items.js';
import { passiveFactor } from '../js/skill_rules.js';
import { heroSheet, statDelta, statText } from '../js/sheet.js';
import { forgeNotice, graftPanel, temperPreview } from '../js/gear_actions.js';
import { rememberBuild } from '../js/loadouts.js';

test('critical and percentage comparisons agree with the displayed, rounded endpoints', () => {
  assert.equal(statText(2.13, '×'), '×2.13');
  assert.equal(statDelta(2.13, 2.10, '×'), '+0.03');
  assert.equal(statDelta(2.13, 2.14, '×'), '−0.01');
  assert.equal(statDelta(2.134, 2.127, '×'), '');
  assert.equal(statText(0.3 - 0.1 - 0.2, '%'), '0%');
  assert.equal(statDelta(0.1646, 0.1644, '%'), '+0.1%');
  assert.equal(statDelta(0.336, 0.334, 's'), '+0.01s');
  assert.equal(statDelta(1500, 17500), '−16,000');
  assert.equal(statDelta(20, null), '');
});

test('Naked to the Sky affects the sword estimate in the same proportion as a sword hit', () => {
  const h = newAccount().heroes[0];
  h.gear.helm = referenceRare(6, 'helm', null, ['crit']);
  const before = statsOf(h.gear, h.talents, h.lvl);
  h.talents.dK = 1;
  const after = statsOf(h.gear, h.talents, h.lvl);
  assert.ok(before.armour > 0);
  assert.equal(after.armour, 0);
  assert.equal(after.dps, before.dps * passiveFactor(after, false));
  const sheet = heroSheet(h, 1);
  assert.equal(sheet.groups.Sword.dps.value, Math.round(after.dps));
  assert.match(sheet.groups.Sword.dps.note, /Naked to the Sky/);
});

test('the anvil previews the next sword or armour roll across all temper steps without changing it', () => {
  for (const item of [{ dmg: [14, 22] }, { arm: 6 }, { arm: 21 }]) {
    for (let t = 0; t <= TEMPER_MAX; t++) {
      const it = { ...item, temper: t };
      const before = structuredClone(it);
      const preview = temperPreview(it);
      assert.deepEqual(it, before);
      if (t === TEMPER_MAX) {
        assert.match(preview, /Fully tempered/);
        continue;
      }
      const roll = n => (it.dmg || [it.arm]).map(v => Math.round(v * temperMul({ temper: n }))).join('–');
      assert.ok(preview.includes(roll(t + 1)));
      if (roll(t + 1) === roll(t)) assert.match(preview, /Still rounds/);
      else assert.ok(preview.includes(roll(t)));
    }
  }
});

test('the forge discloses every build that shares this exact piece and excludes protected spares', () => {
  const h = newAccount().heroes[0];
  const it = h.gear.sword = referenceRare(4, 'sword', null, ['crit']);
  assert.equal(forgeNotice(h, it), '');
  rememberBuild(h, 0, 'Heavy');
  rememberBuild(h, 2, 'Storm');
  it.locked = true;
  assert.match(forgeNotice(h, it), /locked.*Heavy · Storm/);
  const other = referenceRare(4, 'sword', null, ['crit']);
  h.gear.sword = other;
  h.bag.push(it);
  assert.equal(forgeNotice(h, other), '');
  assert.doesNotMatch(graftPanel(h, other), /graft-choices/);
  delete it.locked;
  assert.doesNotMatch(graftPanel(h, other), /graft-choices/);
  h.bag.push(referenceRare(4, 'sword', null, ['critd']));
  assert.match(graftPanel(h, other), /graft-choices/);
});
