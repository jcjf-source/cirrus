import test from 'node:test';
import assert from 'node:assert/strict';
import { focus, keyOrder, KEY_NAMES, bellLine, swingAngle } from '../js/night_rules.js';
import { acrossCourt, inLane } from '../js/shelf.js';
import { attackNote } from '../js/attack_notes.js';
import { NODES } from '../js/atlas.js';
import { LAMP_FOES } from '../js/lamplit.js';
import { STAIR_FOES } from '../js/stairway.js';
import { champions, sentries, procession, localWaves, tideGuards } from '../js/sites.js';

test('both night courts teach their own four residents in the missions and guard pairs', () => {
  for (const [realm, foes] of [['lamps', LAMP_FOES], ['stair', STAIR_FOES]]) {
    const seen = new Set();
    const uses = pack => {
      const here = Object.keys(pack).filter(k => foes[k]);
      assert.ok(here.length);
      for (const k of here) seen.add(k);
    };
    for (const key of ['west', 'arrival', 'clue']) {
      for (const w of localWaves[realm + '.' + key]) uses(w);
    }
    for (let i = 0; i < 3; i++) uses(sentries(realm + '.watch', i));
    assert.equal(champions[realm].length, 2);
    for (const k of champions[realm]) assert.ok(foes[k]);
    assert.ok(procession(realm + '.east').filter(k => foes[k]).length >= 4);
    const guards = tideGuards[realm + '.tide'];
    assert.ok(guards.filter((_, i) => i % 2).every(k => foes[k]));
    assert.deepEqual([...seen].sort(), Object.keys(foes).sort());
    for (const key of ['arrival', 'watch', 'east', 'west', 'tide', 'gate', 'clue']) {
      assert.equal(NODES[realm + '.' + key].boss, undefined);
    }
  }
});

test('a repeatable console rehearsal visits every key with no consecutive duplicate', () => {
  const variations = new Set();
  for (let n = -100; n < 320; n++) {
    const order = keyOrder(n);
    assert.deepEqual(order, keyOrder(n));
    assert.equal(order.length, 4);
    assert.equal(new Set(order).size, 3);
    assert.ok(order.every((key, i) => KEY_NAMES[key] && order[i - 1] !== key));
    variations.add(order.join(''));
  }
  assert.equal(variations.size, 12);
});

test('a projector locks exactly when its beam is on the front of the screen', () => {
  const screen = { x: -6, z: 5, width: 4.8 };
  for (const q of [{ x: -2, z: 13 }, { x: -10, z: 13 }, { x: -6, z: 15 }]) {
    for (const offset of [-5.6, -2.401, -2.4, 0, 2.4, 2.401, 5.6]) {
      const a = focus(q, screen, offset);
      assert.ok(Math.abs(q.x + Math.sin(a.yaw) * a.length - screen.x - offset) < 1e-8);
      assert.ok(Math.abs(q.z + Math.cos(a.yaw) * a.length - screen.z) < 1e-8);
      assert.equal(a.aligned, Math.abs(offset) <= 2.4);
    }
  }
});

test('spindle and fountain lanes cover the target and terminate at the far edge', () => {
  const B = { x: 1.2, z: -35, r: 13 };
  for (let i = 0; i < 64; i++) {
    const from = { x: B.x + 12 * Math.cos(i), z: B.z + 12 * Math.sin(i) };
    for (let j = 0; j < 32; j++) {
      const p = { x: B.x + 9 * Math.sin(j), z: B.z + 9 * Math.cos(j) };
      const line = acrossCourt(B, from, p, i % 2 ? 3.6 : 3.1);
      assert.ok(inLane(line, p.x, p.z));
      const x = line.x + line.len * Math.sin(line.yaw), z = line.z + line.len * Math.cos(line.yaw);
      assert.ok(Math.abs(Math.hypot(x - B.x, z - B.z) - B.r) < 1e-7);
    }
  }
});

test('the pendulum swings within its hinge limits over the marked strip and each trap gives defeat advice', () => {
  const p = { x: 4, z: -6 };
  for (let i = 0; i < 4; i++) {
    const l = bellLine(p, i);
    const inside = (down, across) => inLane(l, p.x + down * Math.sin(l.yaw) + across * Math.cos(l.yaw),
      p.z + down * Math.cos(l.yaw) - across * Math.sin(l.yaw));
    assert.ok(inside(0, 0));
    assert.ok(inside(l.len / 2 - 0.01, l.w / 2 - 0.01));
    assert.ok(!inside(0, -l.w / 2 - 0.01));
    assert.ok(!inside(-l.len / 2 - 0.01, 0));
  }
  for (let i = 0; i <= 101; i++) assert.ok(Math.abs(swingAngle(i / 100)) <= 0.5);
  for (const move of ['vat', 'spindle', 'pendulum']) assert.ok(attackNote(null, { move }).hint);
});
