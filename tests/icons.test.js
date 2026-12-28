import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { FOE_ART, HUNT_ART, HUNT_AUDIO, ITEM_ART, PORTRAITS, STAGE_ART, TURNAROUNDS } from '../js/icon_index.js';
import { bossArt, foeArt, itemArt, isleArt } from '../js/icons.js';
import { SETS } from '../js/items.js';

test('each set painting overrides its own slot and leaves the base icon intact', () => {
  for (const { id, pieces } of SETS) for (const { slot, base } of pieces) {
    const icon = itemArt(slot, base, null, id);
    assert.ok(icon.includes('item-' + id + '-' + slot + '.webp'), id + ' ' + slot);
    assert.notEqual(icon, itemArt(slot, base));
  }
});

test('the generated index includes the paintings on disk and no missing references', () => {
  const files = readdirSync(new URL('../art/ui/', import.meta.url));
  for (const [prefix, keys] of [['boss-', PORTRAITS], ['foe-', FOE_ART], ['item-', ITEM_ART], ['stage-', STAGE_ART], ['hunt-', HUNT_ART]]) {
    const found = files.filter((f) => f.startsWith(prefix) && f.endsWith('.webp') && f !== 'boss-other.webp');
    assert.deepEqual([...keys].map((id) => prefix + id + '.webp').sort(), found.sort(), 'Run node tools/preload.mjs');
  }
  const banks = readdirSync(new URL('../sfx/', import.meta.url));
  assert.deepEqual([...HUNT_AUDIO], ['huntsman','iron-hunt'].filter(id => banks.includes(id + '.wav')));
});

test('regional enemies have distinct portraits and missing paintings make no request', () => {
  for (const id of ['usher', 'runner', 'keeper', 'mason', 'cherub', 'gardener', 'maw', 'graft']) {
    assert.ok(foeArt(id).includes('foe-' + id + '.webp'));
  }
  assert.equal(foeArt('unknown'), '');
  assert.equal(foeArt(), '');
});

test('stage paintings use the same destination ID on the map and in its details', () => {
  for (const realm of ['shelf', 'orchards', 'lamps', 'stair']) for (const key of ['arrival', 'west', 'watch', 'east', 'tide', 'gate', 'clue']) {
    const node = realm + '.' + key;
    for (const kind of [0, 20]) assert.ok(isleArt(null, kind, node).includes('stage-' + realm + '-' + key + '.webp'), node);
  }
});

test('equipment turnarounds are discoverable without fetching the image', () => {
  const files = {};
  for (const dir of ['hero', 'items']) {
    for (const name of readdirSync(new URL('../concept-art/' + dir + '/', import.meta.url))) {
      const match = /^turnaround_((set|tier|sword)_[a-z0-9_-]+)\.jpg$/.exec(name);
      if (match && dir === (match[2] === 'sword' ? 'items' : 'hero')) files[match[1]] = 'concept-art/' + dir + '/' + name;
    }
  }
  assert.deepEqual(TURNAROUNDS, files, 'Run node tools/preload.mjs');
  for (const tier of ['pit', 'duskborn', 'eclipse'])
    assert.equal(TURNAROUNDS['tier_' + tier], 'concept-art/hero/turnaround_tier_' + tier + '.jpg');
  for (const id of [...SETS.map(s => 'set_' + s.id), 'sword_bellringer', 'sword_headsman', 'sword_moonhook']) assert.ok(TURNAROUNDS[id]);
});

test('individual paintings override fallbacks and unseen opponents stay hidden', () => {
  const guest = PORTRAITS.has('guest'), blade = ITEM_ART.has('bellringer'), helm = ITEM_ART.has('condemned-helm');
  try {
    PORTRAITS.delete('guest');
    ITEM_ART.delete('bellringer');
    ITEM_ART.delete('condemned-helm');
    assert.match(bossArt('guest'), /boss-other\.webp/);
    assert.match(itemArt('sword', 3), /item-sword-0\.webp/);
    assert.match(itemArt('helm', 0, null, 'condemned'), /item-helm-0\.webp/);
    PORTRAITS.add('guest');
    ITEM_ART.add('bellringer');
    ITEM_ART.add('condemned-helm');
    assert.match(bossArt('guest'), /boss-guest\.webp/);
    assert.match(bossArt('guest', false), /boss-other\.webp/);
    assert.match(itemArt('sword', 3), /item-bellringer\.webp/);
    assert.match(itemArt('helm', 0, null, 'condemned'), /item-condemned-helm\.webp/);
    assert.match(itemArt('helm', 0), /item-helm-0\.webp/);
  } finally {
    if (!guest) PORTRAITS.delete('guest');
    if (!blade) ITEM_ART.delete('bellringer');
    if (!helm) ITEM_ART.delete('condemned-helm');
  }
});
