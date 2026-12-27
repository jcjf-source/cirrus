import test from 'node:test';
import assert from 'node:assert/strict';
import { BONES } from '../js/herorig.js';
import fallback from '../js/mesh/hero.js';
import pit from '../js/mesh/pit.js';
import duskborn from '../js/mesh/duskborn.js';
import sovereign from '../js/mesh/sovereign.js';
import { ARMOUR } from '../js/regalia.js';
import { fittings } from '../js/wardrobe.js';
import { heroLook } from '../js/items.js';

// The four visible pieces have to move with these joints even when another
// tier supplies every neighbouring piece. Allow extra bones for new details.
const joints = {
  helm: ['head'],
  chest: ['torso', 'shR', 'shL'],
  gloves: ['haR', 'haL'],
  boots: ['ftR', 'ftL'],
};

function checkWeights(part, label) {
  assert.ok(part?.p && part.j && part.w, label + ' is missing skin data');
  const vertices = Buffer.from(part.p, 'base64').length / 6;
  const indices = Buffer.from(part.j, 'base64'), weights = Buffer.from(part.w, 'base64');
  assert.equal(indices.length, vertices * 4, label + ' joint count');
  assert.equal(weights.length, indices.length, label + ' weight count');
  const bones = new Set(Object.values(BONES)), used = new Set();
  for (let i = 0; i < indices.length; i += 4) {
    let sum = 0;
    for (let k = i; k < i + 4; k++) {
      if (!bones.has(indices[k])) assert.fail(label + ' unknown joint ' + indices[k]);
      if (weights[k]) used.add(indices[k]);
      sum += weights[k];
    }
    if (sum !== 255) assert.fail(label + ' incomplete joint weights at vertex ' + i / 4);
  }
  return used;
}

for (const [tier, mesh] of [[0, fallback], [0, pit], [1, duskborn], [2, sovereign]]) {
  const name = mesh === fallback ? 'Starter stand-in' : ARMOUR[tier];
  test(name + ' fits the Gladiator skeleton in both detail levels', () => {
    for (const [slot, required] of Object.entries(joints)) {
      const id = slot + tier, part = mesh[id];
      assert.ok(part, 'Missing ' + id);
      for (const key of ['main', 'low']) {
        const label = id + '.' + key;
        const used = checkWeights(part[key], label);
        if (mesh !== fallback) {
          for (const uv of ['t', 't2']) {
            assert.equal(Buffer.from(part[key][uv], 'base64').length, part[key].nv * 8, label + ' ' + uv);
          }
        }
        for (const name of required) assert.ok(used.has(BONES[name]), label + ' detached from ' + name);
      }
      if (part.glow) checkWeights(part.glow, id + '.glow');
    }
  });
}

test('Practice can compare the three base outfits with one sword and leave the crew alone', () => {
  const gear = fittings({}, { set: 'condemned' }), original = structuredClone(gear);
  const item = { slot: 'chest', base: 1, rarity: 2 };
  for (const [tier, set] of ['pit', 'duskborn', 'sovereign'].entries()) {
    const kit = fittings(gear, { item, set });
    assert.deepEqual(heroLook(kit), { helm: tier, chest: tier, gloves: tier, boots: tier });
    assert.equal(kit.sword, gear.sword);
    const override = fittings(gear, { set, sword: 0 });
    assert.equal(override.sword.base, 0);
    assert.equal(override.sword.set, undefined);
    assert.equal(fittings(gear, { set, compare: true }), gear);
  }
  assert.equal(fittings(gear, { item, set: '' }).chest, item);
  assert.deepEqual(gear, original);
});
