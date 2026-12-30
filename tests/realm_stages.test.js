import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS } from '../js/atlas.js';
import { practiceCrew } from '../js/practice.js';
import { REALMS } from '../js/realms.js';
import { stageNow, stageOf, stagesFor, stageVoyage } from '../js/realm_stages.js';

test('Explore lists a stage for every site of all twelve realms', () => {
  const { account } = practiceCrew('choir');
  for (const { id } of REALMS) {
    const list = stagesFor(id);
    assert.deepEqual(list.map(s => s.node), REGIONS[id].map(n => n.id));
    assert.equal(new Set(list.map(s => s.slug)).size, list.length, id);
    for (const s of list) {
      const v = stageVoyage(account, id, s.slug);
      assert.equal(v.node, s.node);
      assert.deepEqual([v.hall, v.stage], [null, s.slug]);
      assert.equal(stageNow(v), s);
    }
  }
  for (const bad of [null, '', 'constructor', '__proto__']) {
    assert.deepEqual(stagesFor(bad), []);
    assert.equal(stageOf('stair', bad), undefined);
    assert.equal(stageVoyage(account, 'stair', bad), null);
    assert.equal(stageVoyage(account, 'hours', bad), null);
  }
});
