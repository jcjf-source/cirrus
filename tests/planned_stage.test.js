import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { decode } from '../js/editor/storage.js';
import { levelFrom } from '../js/plan_level.js';
import { practiceCrew } from '../js/practice.js';
import { plannedStage } from '../js/plan_stages.js';
import { stageOf, stageVoyage } from '../js/realm_stages.js';
import sockets from '../js/mesh/halls/tithe-door-sockets.js';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const stage = plannedStage('lamps', 'tithe-door');
const level = () => levelFrom(decode(JSON.parse(read(stage.plan))), { seed: 1321, title: 'The Tithe Door', realm: 'lamps' });

test('Explore recognises each modelled stage of the Thousand Lamps', () => {
  assert.ok(stageOf('lamps', 'tithe-door'));
  assert.ok(stage);
  for(const slug of ['waxworks', 'last-taper', 'last-wick']) {
    assert.ok(stageOf('lamps',slug));
    assert.ok(plannedStage('lamps',slug));
  }
  assert.equal(plannedStage('lamps', 'toString'), undefined);
  assert.equal(plannedStage('orchards', 'tithe-door'), undefined);
});

test('a drawn level begins at its start, in the first room, and has the forecourt as its court', () => {
  const lay = level();
  assert.equal(lay.P[0].id, 'landing');
  assert.equal(lay.start, 0);
  assert.equal(lay.P.find((p) => p.boss).id, 'forecourt');
  assert.equal(lay.room(0, -404), lay.P.findIndex((p) => p.boss));
});

test('the middle of every road is floor, between the heights of its two rooms', () => {
  const lay = level();
  for (const b of lay.B) {
    const x = (b.A[0] + b.C[0]) / 2, z = (b.A[1] + b.C[1]) / 2, y = lay.ground(x, z), ends = [lay.P[b.a].y, lay.P[b.b].y];
    assert.ok(y >= Math.min(...ends) - 0.01 && y <= Math.max(...ends) + 0.01, `${b.id} at ${y}`);
  }
});

test('nobody walks off the edge, wherever they push', () => {
  const lay = level();
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const p of lay.P.filter((q) => q.id !== 'spare')) {
    const o = { x: p.x, z: p.z }; lay.keep(o, 0.45);
    for (let i = 0, a = 0; i < 1500; i++) {
      if (i % 40 === 0) a = R() * Math.PI * 2;
      o.x += Math.sin(a) * 0.2; o.z += Math.cos(a) * 0.2; lay.keep(o, 0.45);
      assert.ok(Number.isFinite(lay.ground(o.x, o.z)), `${p.id}: ${o.x}, ${o.z}`);
    }
  }
});

test('the blank panel shuts the chapel off until it is struck', () => {
  const lay = level(), walk = () => { const o = { x: -60, z: -167 }; for (let i = 0; i < 200; i++) { o.x -= 0.2; lay.keep(o, 0.45); } return o.x; };
  assert.ok(walk() > -69);
  lay.open('blank');
  assert.ok(walk() < -95);
});

test('every model that the hall names is among its own models', () => {
  const dir = new URL('../js/halls/', import.meta.url), mesh = read('js/mesh/halls/tithe-door.js');
  for (const f of readdirSync(dir).filter((n) => /^(mason|tithe-.*)\.js$/.test(n)))
    for (const [, name] of read('js/halls/' + f).matchAll(/'(hall[A-Z]\w+)'/g)) { assert.ok(sockets[name], `${f}: ${name} has no size`); assert.ok(mesh.includes(name), `${f}: ${name} has no mesh`); }
});

test('the voyage to it carries the palette of the halls', () => {
  assert.equal(stageVoyage(practiceCrew('choir').account, 'lamps', 'tithe-door').pal, 'tithe');
});
