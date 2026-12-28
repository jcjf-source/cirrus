import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { sceneryRealm, courtLayout, venue } from '../js/arena_plans.js';
import { COURTS } from '../js/roster.js';
import { NODES } from '../js/atlas.js';
import { travel } from '../js/night_motion.js';
import lamps from '../js/mesh/sockets_lamps.js';
import stair from '../js/mesh/sockets_stair.js';

const read = p => readFileSync(new URL(p, import.meta.url));
// Fingerprints of the approved full-quality floor studies. A checkout
// should verify the published JPEGs without needing the source archive.
const floors = {
  lamps: 'f2143b38a391bad03b550e04241b1c71dcbe1ca5eef6759f3904882412fb843e',
  stair: 'f110139a1315b7c782068bae64eb52fb2cc11ead507a4895d56ee637b994f1cd',
};
for (const [realm, set] of Object.entries({ lamps, stair })) {
  test(`${realm} timbers, wicks and hinges agree with the modelling pack`, () => {
    const notes = JSON.parse(read(`../tools/propsockets_${realm}.json`));
    assert.deepEqual(Object.keys(set), Object.keys(notes));
    for (const [name, record] of Object.entries(set)) {
      const { size, sockets, moving } = notes[name];
      assert.deepEqual(record, JSON.parse(JSON.stringify({ size, sockets, moving })));
      for (const [part, { range: [min, max] }] of Object.entries(moving || {})) {
        const values = Array.from({ length: 600 }, (_, i) => travel(part, i / 10, 2.5));
        assert.ok(Math.max(...values) <= max && Math.min(...values) >= min, name);
        assert.ok(Math.max(...values) - Math.min(...values) > 0.07, name);
      }
    }
    assert.equal(createHash('sha256').update(read(`../art/prop/floor-${realm}.jpg`)).digest('hex'), floors[realm]);
  });

  test(`${realm} has five distinct duels and a sixth skyline for the expedition sites`, () => {
    const layouts = [realm, ...COURTS[realm]].map(id => courtLayout(id, 16.5, [[0, 1]]));
    assert.equal(new Set(layouts.map(p => JSON.stringify(p.anchors))).size, layouts.length);
    assert.equal(new Set(layouts.map(p => JSON.stringify(p.gallery))).size, layouts.length);
    for (const { id, anchors, gallery } of layouts) {
      assert.equal(sceneryRealm(id), realm);
      assert.ok(anchors.length >= 4 && gallery.length >= 10, id);
      assert.ok(gallery.every(a => a.z < -5 && a.y >= 1.44 && Math.abs(Math.hypot(a.x, a.z) - 21.85) < 1e-5));
      for (const o of [...anchors, ...gallery]) assert.ok(set[o.kind], o.kind);
    }
  });

  test(`${realm} leaves space around each landing, the ship and the playable radius`, () => {
    const r = 16.5;
    for (const id of [realm, ...COURTS[realm]]) for (let i = 0; i < 144; i++) {
      const dx = Math.sin(i * Math.PI / 72), dz = Math.cos(i * Math.PI / 72);
      const { anchors, gallery } = courtLayout(id, r, [[dx, dz]]);
      assert.ok(anchors.length && gallery.length);
      for (const { x, z, yaw, kind, scale } of [...anchors, ...gallery]) {
        const [w, , d] = set[kind].size;
        const a = yaw + Math.atan2(x, -z);
        const inset = scale * (Math.abs(w * Math.sin(a)) + Math.abs(d * Math.cos(a))) / 2;
        assert.ok(Math.hypot(x, z) - inset > r, kind);
        assert.ok(x < 0 || Math.abs(z - 1.1) >= 4.8);
        assert.ok(dx * x + dz * z <= 0 || Math.abs(dx * z - dz * x) >= 6.5);
      }
    }
  });
}

test('a borrowed night palette leaves other expeditions alone, but a Descent still belongs to Ignace', () => {
  for (const node of Object.values(NODES).filter(n => ['cloister', 'reliquary'].includes(n.pal))) {
    if (node.key === 'beyond' || !['lamps', 'stair'].includes(node.realm)) assert.equal(venue(node), null, node.id);
  }
  assert.equal(venue(NODES['lamps.descent']), 'lamp');
});
