import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS } from '../js/atlas.js';
import { practiceCrew } from '../js/practice.js';
import { REALMS } from '../js/realms.js';
import * as painted from '../js/painted_stages.js';
import { stageNow, stageOf, stagesFor, stageVoyage } from '../js/realm_stages.js';

test('Explore lists the stages of all twelve realms and takes the painted ones where they exist', () => {
  const { account } = practiceCrew('choir');
  for (const { id } of REALMS) {
    const list = stagesFor(id), own = painted.stagesFor(id);
    assert.equal(own.length > 0, id === 'lamps' || id === 'stair' || id === 'ivory', id);
    if (own.length) assert.equal(list, own);
    if (!own.length || id === 'ivory') assert.deepEqual(list.map(s => s.node), REGIONS[id].map(n => n.id));
    assert.equal(new Set(list.map(s => s.slug)).size, list.length, id);
    for (const s of list) {
      const v = stageVoyage(account, id, s.slug);
      assert.equal(v.node, s.node);
      // One or the other: the panel, the layout and the scenery all choose by these two.
      assert.deepEqual([v.hall, v.stage], own.length ? [s.slug, null] : [null, s.slug]);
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
