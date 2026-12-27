import test from 'node:test';
import assert from 'node:assert/strict';
import { compatible, chooseFragment, armFragment, echo, fragmentHit } from '../js/fragments.js';
import { ORDER } from '../js/data.js';

test('changing a fragment moves the shared socket and never consumes a crew unlock', () => {
  const chart = { fragments: ['verse', 'ash'], eclipses: ['verse'] }, hero = { lvl: 1, socket: null };
  assert.ok(chooseFragment(hero, chart, 'verse', 'fissure', false));
  const light = hero.socket;
  for (const args of [['verse', 'leap', false], ['verse', 'whirl', false], ['ash', 'whirl', true],
      ['splinter', 'fissure', false], ['verse', 'fissure', 'false'], ['toString', 'fissure', true]]) {
    assert.equal(chooseFragment(hero, chart, ...args), false);
    assert.equal(hero.socket, light);
  }
  hero.lvl = 2;
  assert.ok(chooseFragment(hero, chart, 'verse', 'leap', false));
  assert.equal(hero.socket.skill, 'leap');
  assert.ok(chooseFragment(hero, chart, 'verse', 'leap', true));
  assert.deepEqual(hero.socket, { id: 'verse', skill: 'leap', eclipse: true });
  assert.ok(chooseFragment(hero, chart, 'ash', 'whirl', false));
  assert.deepEqual(hero.socket, { id: 'ash', skill: 'whirl', eclipse: false });
  assert.ok(chooseFragment(hero, chart, 'ash', 'whirl', false));
  assert.equal(hero.socket, null);
  assert.deepEqual(chart, { fragments: ['verse', 'ash'], eclipses: ['verse'] });
});

function cast(id, skill, eclipse = false) {
  const s = { socket: { id, skill, eclipse }, mods: {} }, act = { id: skill };
  armFragment(s, act);
  const blasts = [], lines = [], hits = [], later = [];
  const g = {
    s, p: { x: 3, z: 5 }, st: { area: 0, life: 100 },
    tasks: [],
    fx: { decal: (kind, x, z, options) => options, beam() {}, sparks() {}, chainTo() {} },
    after: (time, f) => later.push(f),
    boom: (...args) => blasts.push(args),
    fissure: (...args) => lines.push(args),
    hit: (...args) => hits.push(args),
  };
  const resolve = () => {
    later.splice(0).forEach(f => f());
    g.tasks.splice(0).forEach(task => task(1));
  };
  return { s, g, act, blasts, lines, hits, resolve };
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
    act.debt = true;
    echo(g, act, 0, 1, 2);
    echo(g, act, 0, 1, 2);
    echo(g, { id: 'fissure' }, 0, 1, 2);
    resolve();
    assert.equal(lines.length, 3);
    assert.ok(lines.every((args) => args[4] === undefined));
    assert.deepEqual(lines[1].slice(0, 4), [dark ? Math.PI : 0, (dark ? 0.85 : 0.65) * 0.65, 1, dark ? 12 : 2]);
    assert.ok(lines.every(args => args[5] === 'verse' && args[6]));
  }
});

test('Eclipse Leap echoes the landing or the takeoff, even if the caster has moved', () => {
  for (const dark of [false, true]) {
    const { g, act, blasts, resolve } = cast('verse', 'leap', dark);
    Object.assign(act, { x0: 10, z0: 20, debt: true });
    echo(g, act, 0, 31, 41);
    resolve();
    assert.deepEqual(blasts[0].slice(0, 2), dark ? [10,20] : [31,41]);
    assert.equal(blasts[0][4].proc, 1);
    assert.equal(blasts[0][4].gem, undefined);
    assert.equal(blasts[0][4].debt, true);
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

test('a delayed Falling Candles mark survives until impact, including the final fraction of a frame', () => {
  for (const hz of [15, 30, 60, 144]) {
    const { g, act, blasts } = cast('ash', 'chain', true);
    const dt = Math.min(0.034, 1 / hz);
    let mark, lost = 0;
    g.fx.decal = (kind, x, z, options) => (mark = options);
    g.hurt = d => { lost += d; };
    fragmentHit(g, { x: 0, z: 0 }, act.gem);
    // Black Chain hits in a queued task. Its new mark is drawn this frame,
    // but the task counting down to impact starts on the next one.
    assert.equal(mark.elapsed(), 0);
    let frames = 0;
    while (g.tasks.length && frames++ < hz * 3) {
      assert.ok(mark.elapsed() < mark.dur);
      assert.equal(lost, 0);
      g.tasks = g.tasks.filter(task => task(dt) !== false);
    }
    assert.equal(mark.elapsed(), mark.dur);
    assert.equal(blasts.length, 1);
    assert.equal(lost, 12);
    assert.ok(frames * dt >= 0.95 - 1e-9 && frames * dt <= 0.95 + dt + 1e-9);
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
