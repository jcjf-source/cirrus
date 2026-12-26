import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { ITEM_ART, PORTRAITS } from '../js/icon_index.js';
import { bossArt, itemArt } from '../js/icons.js';

test('the generated index includes the paintings on disk and no missing references', () => {
  const files = readdirSync(new URL('../art/ui/', import.meta.url));
  for (const [prefix, keys] of [['boss-', PORTRAITS], ['item-', ITEM_ART]]) {
    const found = files.filter((f) => f.startsWith(prefix) && f.endsWith('.webp') && f !== 'boss-other.webp');
    assert.deepEqual([...keys].map((id) => prefix + id + '.webp').sort(), found.sort(), 'Run node tools/preload.mjs');
  }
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
