import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { FOE_ART, HUNT_ART, HUNT_AUDIO, ITEM_ART, PORTRAITS, STAGE_ART } from '../js/icon_index.js';
import { bossArt, foeArt, itemArt, isleArt } from '../js/icons.js';
import { REALM_SETS } from '../js/items.js';

test('each set painting overrides its own slot and leaves the base icon intact', () => {
  for (const { id, pieces } of REALM_SETS) for (const { slot, base } of pieces) {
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

test('equipment reference sheets stay outside the published art directory', () => {
  const files = readdirSync(new URL('../art/', import.meta.url), { recursive: true });
  assert.deepEqual(files.filter(name => /(^|[\\/])turnaround_(set|tier|sword)_/i.test(name)), []);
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
