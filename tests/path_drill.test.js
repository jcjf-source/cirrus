import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/audio.js';
import { practiceCrew, packName, PACKS } from '../js/practice.js';

// Only the world renderer needs a canvas. Keep the mission, Practice
// voyage, wave and reward logic real.
const context = new Proxy({}, { get(_, key) {
  return key === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }) : () => context;
} });
const prior = globalThis.document;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { Missions } = await import('../js/missions.js');
if (prior) globalThis.document = prior;
else delete globalThis.document;

class Ring extends Missions(class { updateEncounter() {} }) {
  constructor(target) {
    super();
    this.practice = practiceCrew('castellan', new URLSearchParams({ target, level: 40 }));
    this.s = this.practice.account.heroes[0];
    this.s.lvl = this.practice.level;
    this.node = this.practice.preview;
    this.bossAt = 1;
    this.p = { x: 0, z: 6, um: 40, flasks: 1, cds: {} };
    this.foes = [];
    this.messages = [];
    this.rewards = [];
    this.ui = { banner: (...text) => this.messages.push(text) };
    this.world = { callShip: () => this.rewards.push('ship') };
    this.arriveAtCourt({ x: 0, z: 0, r: 16.5 });
  }
  spawn(kind, x, z, home, pack, trait) {
    const e = { kind, x, z, home, pack, trait, max: 100 };
    this.foes.push(e);
    return e;
  }
  entrance(e, how, delay) { e.entry = [how, delay]; }
  onClear() { this.rewards.push('clear'); }
  make(n) { return n; }
  toss(item) { this.rewards.push(item); }
  coins(x, z, n) { this.rewards.push(n); }
  defeatAll() { for (const f of this.foes) f.dead = true; }
}

test('the Proving Ring carries the fight across three waves and awards a single clear', () => {
  const g = new Ring('rounds'), clears = g.s.clears;
  assert.equal(g.practice.drill, 'rounds');
  assert.equal(g.practice.safe, true);
  assert.equal(packName('rounds'), 'The Proving Ring');
  assert.equal(g.p.um, 100);
  g.p.um = 22;
  g.p.cds.leap = 5;
  for (const [i, count] of [4, 4, 3].entries()) {
    assert.equal(g.objective.wave, i + 1);
    assert.equal(g.objective.rounds, 3);
    assert.ok(g.messages[i][1].includes('Round ' + (i + 1) + ' of 3'));
    const live = g.foes.filter(e => !e.dead);
    assert.equal(live.length, count);
    for (const f of live) {
      assert.equal(f.xpk, 0);
      assert.ok(f.hp > 100 && f.hp === f.max);
      assert.deepEqual(f.entry, ['beam', .5]);
    }
    assert.equal(g.p.um, 22);
    assert.equal(g.p.cds.leap, 5);
    assert.equal(g.p.flasks, 1);
    assert.deepEqual(g.rewards, []);
    g.updateEncounter(2);
    assert.equal(g.objective.wave, i + 1);
    g.defeatAll();
    // The last enemy can die after the hero has backed onto the bridge.
    g.p.z = 21;
    g.updateEncounter(1);
    assert.equal(g.objective.wave, i + 1);
    g.updateEncounter(.11);
  }
  const totals = {};
  for (const e of g.foes) totals[e.kind] = (totals[e.kind] ?? 0) + 1;
  assert.deepEqual(totals, PACKS.rounds);
  assert.deepEqual(g.foes.filter(f => f.trait).map(f => [f.kind, f.trait]), [['usher', 'quick']]);
  g.updateEncounter(3);
  assert.equal(g.s.clears, clears + 1);
  assert.equal(g.objective, null);
  assert.ok(g.bossDead);
  assert.equal(g.p.flasks, 3);
  assert.deepEqual(g.rewards, ['clear', 2, 8, 'ship']);
  assert.equal(g.messages.at(-1)[0], 'Three rounds won');
});

test('a revived opponent restarts the interval before a wave may advance', () => {
  const g = new Ring('rounds');
  g.defeatAll();
  g.updateEncounter(.95);
  g.foes[0].dead = false;
  g.updateEncounter(.25);
  g.defeatAll();
  g.updateEncounter(.25);
  assert.equal(g.objective.wave, 1);
  g.updateEncounter(.9);
  assert.equal(g.objective.wave, 2);
});

test('the one-wave Chain Yard keeps its original sizes, timing and reward', () => {
  const g = new Ring('yard');
  assert.equal(g.p.um, 100);
  assert.equal(g.foes.length, 5);
  assert.deepEqual(g.foes.map(e => e.max), [1400, 1400, 1400, 1400, 500]);
  assert.equal(g.objective.rounds, undefined);
  g.defeatAll();
  g.updateEncounter(1.2);
  assert.equal(g.objective, null);
  assert.equal(g.messages.length, 2);
  assert.deepEqual(g.rewards, ['clear', 2, 8, 'ship']);
});
