import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES } from '../js/atlas.js';
import { FOES, realmById } from '../js/data.js';
import { CHAMPION_KINDS, championScale, championRadius, championReach, packChampion } from '../js/champions.js';
import { FIRST, WAVES, vaultPack } from '../js/encounter_packs.js';
import { orchardApproach } from '../js/orchard.js';
import { LAMP_FOES, lampApproach } from '../js/lamplit.js';
import { STAIR_FOES, stairApproach } from '../js/stairway.js';
import { fountainWave, shelfApproach } from '../js/shelf.js';
import { localWaves, sentries } from '../js/sites.js';

test('all 23 champion silhouettes have bounded collision and attack reach', () => {
  const sizes = {
    votary: 1.75, choir: 2, hart: 1.7, candle: 1.8, weaver: 1.8,
    sentinel: 1.55, solarius: 1.55, seraph: 1.7, bellbearer: 1.5,
    usher: 1.7, keeper: 1.55, mason: 1.75, cherub: 2, gardener: 1.75, graft: 1.55,
    porter: 1.55, wickrunner: 1.85, waxknight: 1.55, lampthief: 1.8,
    prefect: 1.65, page: 1.8, imp: 1.9, stall: 1.5,
  };
  assert.deepEqual(new Set(CHAMPION_KINDS), new Set(Object.keys(sizes)));
  for (const [kind, size] of Object.entries(sizes)) {
    const r = FOES[kind].r;
    assert.equal(championScale(kind), size);
    assert.equal(championRadius(kind, r), Math.min(1.5, r * size));
    assert.equal(championReach({ kind }), 1);
    assert.equal(championReach({ kind, elite: { id: 'quick' } }), Math.min(1.4, 1 + (size - 1) / 2));
  }
  for (const kind of ['wisp', 'hound', 'pilgrim', 'runner', 'maw', 'boss', 'constructor', 'unknown']) {
    assert.equal(championScale(kind), 1);
    assert.equal(championReach({ kind, elite: true }), 1);
    assert.equal(packChampion({ [kind]: 9 }, { procession: true }), undefined);
  }
});

const noRoll = () => assert.fail('a scripted wave must not reroll its commander');
test('the opening and both vault tiers keep the scripted Votary', () => {
  for (const region of Object.values(FIRST)) {
    for (const pack of [...region.stand, ...region.waves]) {
      assert.equal(packChampion(pack, { first: true }, noRoll), pack.lead ? 'votary' : undefined);
    }
  }
  for (const threat of [1, 2, 40]) {
    assert.equal(packChampion(vaultPack(threat), {}, noRoll), 'votary');
    assert.equal(packChampion(vaultPack(threat), { procession: true }, noRoll), 'votary');
  }
});

test('named formations retain authored leaders and never promote the swarm', () => {
  const scripted = [
    ...localWaves['shelf.arrival'].map(pack => [pack, 'usher']),
    ...localWaves['shelf.clue'].map(pack => [pack, 'usher']),
    ...localWaves['orchards.west'].map(pack => [pack, 'cherub']),
    [fountainWave(1, false), 'votary'], [fountainWave(2, false), 'usher'],
    [sentries('shelf.watch', 1), 'votary'], [sentries('shelf.watch', 2), undefined],
    [sentries('orchards.watch', 1), undefined], [sentries('orchards.watch', 2), 'cherub'],
    [{ graft: 1, gardener: 1, maw: 1 }, undefined],
    [{ swarm: 9 }, undefined], [{ crowd: 24 }, undefined],
  ];
  for (const [pack, original] of scripted) {
    assert.equal(packChampion(pack, { named: true }, noRoll), undefined);
    assert.equal(packChampion(pack, { named: true, procession: true }, noRoll), original);
  }
  assert.equal(packChampion({ swarm: 7, votary: 2 }, {}, noRoll), undefined);
  assert.equal(packChampion({ wisp: 5, sentinel: 1 }, {}, noRoll), undefined);
  assert.equal(packChampion({ wisp: 5, sentinel: 1 }, { procession: true }), 'sentinel');
});

test('the ordinary 26% roll includes authored counts and discounts the three largest life pools', () => {
  const sample = (pack, n = 100) => {
    const out = {};
    for (let i = 0; i < n; i++) {
      const kind = packChampion(pack, {}, () => (i + 0.5) / n) ?? 'none';
      out[kind] = (out[kind] ?? 0) + 1;
    }
    return out;
  };
  assert.deepEqual(sample({ votary: 3, candle: 1 }, 200), { votary: 39, candle: 13, none: 148 });
  for (const kind of ['bellbearer', 'solarius', 'stall']) {
    assert.deepEqual(sample({ [kind]: 1, choir: 2 }, 900), { choir: 208, [kind]: 26, none: 666 });
  }
  assert.equal(packChampion({ hart: 3 }, {}, () => 0.26), undefined);
});

test('the campaign keeps its fifteen champions and each new local is reachable on its own approach', () => {
  const approaches = Object.values(NODES).map(n => shelfApproach(n) || orchardApproach(n)).filter(Boolean);
  const groups = [...realmById.shelf.packs, ...realmById.orchards.packs, ...approaches, ...WAVES];
  for (const procession of [false, true]) {
    const found = new Set();
    for (const pack of groups) {
      for (let i = 0; i < 100; i++) {
        const kind = packChampion(pack, { procession }, () => (i + 0.5) / 100);
        if (!kind) continue;
        assert.ok(pack[kind] > 0);
        found.add(kind);
      }
    }
    const campaign = CHAMPION_KINDS.filter(k => !LAMP_FOES[k] && !STAIR_FOES[k]);
    assert.equal(campaign.length, 15);
    assert.deepEqual(found, new Set(campaign));
    for (const [pool, approach] of [[LAMP_FOES, lampApproach], [STAIR_FOES, stairApproach]]) {
      const locals = new Set();
      for (const pack of Object.values(NODES).map(approach).filter(Boolean)) {
        for (let i = 0; i < 100; i++) {
          const kind = packChampion(pack, { procession }, () => (i + 0.5) / 100);
          if (!kind) continue;
          assert.ok(pack[kind] > 0);
          if (pool[kind]) locals.add(kind);
          found.add(kind);
        }
      }
      assert.deepEqual(locals, new Set(Object.keys(pool)));
    }
    assert.deepEqual(found, new Set(CHAMPION_KINDS));
  }
});
