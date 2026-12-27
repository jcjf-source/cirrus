import test from 'node:test';
import assert from 'node:assert/strict';
import { compatible, armFragment, echo, fragmentHit } from '../js/fragments.js';
import { ORDER } from '../js/data.js';

function cast(id, skill, eclipse = false) {
  const s = { socket: { id, skill, eclipse }, mods: {} }, act = { id: skill };
  armFragment(s, act);
  const blasts = [], lines = [], hits = [], later = [];
  const g = {
    s, p: { x: 3, z: 5 }, st: { area: 0, life: 100 },
    fx: { decal() {}, beam() {}, sparks() {}, chainTo() {} },
    after: (time, f) => later.push(f),
    boom: (...args) => blasts.push(args),
    fissure: (...args) => lines.push(args),
    hit: (...args) => hits.push(args),
  };
  return { s, g, act, blasts, lines, hits, resolve: () => later.splice(0).forEach((f) => f()) };
}

test('only a compatible manual attack receives a token and the token is local to that cast', () => {
  assert.deepEqual(ORDER.filter((id) => compatible('verse', id)), ['fissure', 'leap']);
  for (const id of ['ash','splinter']) {
    assert.deepEqual(ORDER.filter((skill) => compatible(id, skill)), ['fissure', 'whirl', 'leap', 'chain']);
  }
  const { s, act } = cast('ash', 'chain');
  const other = { id: 'chain' };
  armFragment(s, other);
  act.gem.fired = true;
  assert.equal(other.gem.fired, false);
  assert.equal(s.socket.fired, undefined);
  assert.equal(cast('ash', 'roar').act.gem, undefined);
});

test('Second Verse echoes all three lines exactly once and never gives the echoes a token', () => {
  for (const dark of [false, true]) {
    const { s, g, act, lines, resolve } = cast('verse', 'fissure', dark);
    s.mods.fissure = 'fork';
    echo(g, act, 0, 1, 2);
    echo(g, act, 0, 1, 2);
    echo(g, { id: 'fissure' }, 0, 1, 2);
    resolve();
    assert.equal(lines.length, 3);
    assert.ok(lines.every((args) => args[4] === undefined));
    assert.deepEqual(lines[1].slice(0, 4), [dark ? Math.PI : 0, (dark ? 0.85 : 0.65) * 0.65, 1, dark ? 12 : 2]);
    assert.ok(lines.every(args => args[5] === 'verse'));
  }
});

test('Eclipse Leap echoes the landing or the takeoff, even if the caster has moved', () => {
  for (const dark of [false, true]) {
    const { g, act, blasts, resolve } = cast('verse', 'leap', dark);
    Object.assign(act, { x0: 10, z0: 20 });
    echo(g, act, 0, 31, 41);
    resolve();
    assert.deepEqual(blasts[0].slice(0, 2), dark ? [10,20] : [31,41]);
    assert.equal(blasts[0][4].proc, 1);
    assert.equal(blasts[0][4].gem, undefined);
  }
});

test('Falling Candles uses one target per channel and lets the caster escape an Eclipse blast', () => {
  for (const dark of [false, true]) {
    const { g, act, blasts, resolve } = cast('ash', 'whirl', dark);
    g.hurt = () => assert.fail('the player stepped out of the blast');
    for (let i = 0; i < 20; i++) fragmentHit(g, { x: i, z: 9 }, act.gem);
    g.p.x += 8;
    resolve();
    assert.equal(blasts.length, 1);
    assert.deepEqual(blasts[0].slice(0,2), dark ? [3,5] : [0,9]);
    assert.equal(blasts[0][4].proc, 1);
  }
});

test('Shrapnel Saints waits for the first kill and its dark face seeks the nearest surviving champion', () => {
  for (const dark of [false, true]) {
    const { g, act, hits, resolve } = cast('splinter', 'chain', dark);
    const enemies = [{ x: 3, z: 0, kind: 'boss' }, { x: 1, z: 0 }, { x: 2, z: 0, elite: {} }];
    const victim = { x: 0, z: 0, hp: 1 };
    g.near = (x,z,r,f) => [victim, ...enemies].forEach(f);
    fragmentHit(g, victim, act.gem);
    assert.equal(act.gem.fired, false);
    victim.hp = 0;
    fragmentHit(g, victim, act.gem);
    fragmentHit(g, { x: 1, z: 0, hp: -1 }, act.gem);
    resolve();
    assert.deepEqual(hits.map(([e]) => e.x), dark ? [2] : [1,2,3]);
    assert.ok(hits.every(([, , o]) => o.proc && !o.gem));
  }
});
