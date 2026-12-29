import test from 'node:test';
import assert from 'node:assert/strict';
import { Deck, foe, noop } from './arena_deck.js';
import { BOSSES } from '../js/bosses.js';
import { FOES, HORDE, OMENS } from '../js/data.js';
import { NODES, DESCENT, playableVoyage, voyage } from '../js/atlas.js';
import { CHAMPION_KINDS, championRadius } from '../js/champions.js';
import { anchored } from '../js/chain_rules.js';
import { practiceCrew } from '../js/practice.js';
import { newAccount } from '../js/saves.js';
import { onFloor } from '../js/footprint.js';
import {
  LAB_BOSSES, LAB_ENEMIES, labTarget, labVoyage, labTargetKey, labTargetName, addLabEnemies,
} from '../js/lab_targets.js';

const { Missions } = await import('../js/missions.js');
const { Ai } = await import('../js/ai.js');
const B = { x: 4, z: -18, r: 16.5 };

// Use the real court transition, AI, Combat and Powers. Only the mesh
// factory and unrelated campaign events are replaced by the test deck.
class Court extends Missions(Ai(class extends Deck {
  updateEncounter() {}
  active(e) { return !e.dead && e.st !== 'idle' && e.st !== 'march'; }
})) {
  constructor(raw) {
    super('castellan', 0, []);
    const target = labTarget(raw);
    this.node = NODES['shelf.arrival'];
    this.practice = { lab: { target }, preview: this.node };
    Object.assign(this.s, { node: this.node.id, first: false, length: 0, boss: null });
    this.bossAt = 1;
    this.bossDead = false;
    Object.assign(this.p, { x: B.x, z: B.z + 5, flasks: 1 });
    this.fallers = [];
    this.world.platformAt = () => this.bossAt;
    this.ui.banner = noop;
    this.stops = [];
    this.damage = [];
    this.report = {
      stop: (result, hero) => this.stops.push([result, hero]),
      strike: (hero, e, d) => this.damage.push(d),
    };
    this.nextGo = this.nextBlow = this.formT = 99;
    this.lineCd = this.songCd = this.packs = new Map([['court', {}]]);
    this.arriveAtCourt(B);
  }
  spawn(kind, x, z, plat, pack, trait, alert) {
    const d = FOES[kind] || HORDE[kind];
    const body = { root: this.hero.root.clone(), mat: this.hero.mat, update: noop, h: 2, atk: 0 };
    const e = { ...foe(x, z, kind), m: body, hx: x, hz: z, d, plat, pack, trait, st: alert ? 'chase' : 'idle',
      max: 100, r: trait ? championRadius(kind, d.r) : d.r, flash: 0, mv: 0, ph: 0, t: 0, sp: 1, cd: 0, vuln: 0 };
    this.foes.push(e);
    return e;
  }
}

test('the sandbox has every court and living body, with the correct champion whitelist', () => {
  assert.deepEqual(LAB_BOSSES.map(b => b.id).sort(), Object.keys(BOSSES).sort());
  assert.ok(LAB_BOSSES.every(b => b.node !== DESCENT && b.node.boss === b.id && b.name === BOSSES[b.id].name));
  const kinds = ['dummy', ...Object.keys(FOES).filter(k => k !== 'boss'), ...Object.keys(HORDE)];
  assert.deepEqual(LAB_ENEMIES.map(e => e.id).sort(), kinds.sort());
  assert.deepEqual(LAB_ENEMIES.filter(e => e.champion).map(e => e.id).sort(), [...CHAMPION_KINDS].sort());
  for (const { id, champion } of LAB_ENEMIES) {
    const target = labTarget({ packs: [{ kind: id, trait: 'blaze' }] });
    assert.equal(target.packs[0].kind, id);
    assert.equal(target.packs[0].trait, champion ? 'blaze' : '');
  }
});

test('only registered options survive malformed payloads, with five rows and twenty bodies at most', () => {
  assert.deepEqual(labTarget(null), {
    type: 'pack', sun:'practice', manualOmens:[], boss: 'pascal', packs: [{ kind: 'dummy', count: 1, trait: '' }],
    hp: 1, bossHp: 1, dummyLife: 60, timer: 0, distance: 6, tier: 0, seed: 1122,
  });
  const rows = [
    { kind: 'boss' }, { kind: 'constructor' }, { kind: 'keeper', count: 14, trait: '__proto__' },
    { kind: 'choir', count: 50, trait: 'quick' }, { kind: 'wisp', count: -2 },
  ];
  const raw = { type: '<boss>', boss: '__proto__', hp: 999, seed: -5, distance: 42, tier: -5, packs: rows };
  assert.deepEqual(labTarget(raw), {
    type: 'pack', sun:'practice', manualOmens:[], boss: 'pascal', hp: 100, bossHp: 1, dummyLife: 60, timer: 0, seed: 1, distance: 11, tier: 0, packs: [
      { kind: 'keeper', count: 14, trait: '' }, { kind: 'choir', count: 6, trait: 'quick' },
    ],
  });
  assert.equal(raw.packs[3].count, 50);
  const many = labTarget({ packs: Array(9).fill({ kind: 'votary' }), hp: -10, seed: 1e12, tier: 40, distance: -5 });
  assert.equal(many.packs.length, 5);
  assert.deepEqual([many.hp, many.seed, many.tier, many.distance], [1, 999999, 12, 3]);
  assert.deepEqual(labTarget(many), many);
  assert.deepEqual(labTarget(Object.create({ type: 'boss', boss: 'dragon' })), labTarget());
  assert.deepEqual(labTarget({ packs: [null, { kind: {} }], seed: Infinity, tier: NaN }), labTarget());
});

test('all courts can carry or relight the sun with the campaign omens and distinct report keys', () => {
  const { account: { chart: conquest, heroes: [s] } } = practiceCrew('yard');
  for (const { id, node } of LAB_BOSSES) {
    const keys = new Set();
    for (const sun of ['practice','unlit','carry','relight']) {
      const target = { type: 'boss', boss:id, sun };
      const v = labVoyage({ conquest, s }, target);
      const ordinary=voyage(conquest,s,node,0,sun==='relight',v.seed);
      assert.equal(v.sun, sun==='unlit'?null:ordinary.sun);
      assert.deepEqual(v.omens, sun==='unlit'||sun==='practice'?[]:ordinary.omens);
      assert.equal(v.omens.length, sun==='relight'?node.omens.length+1:sun==='carry'?node.omens.length:0);
      for (const omen of v.omens) assert.ok(OMENS.some(o=>o.id===omen),id+' · '+omen);
      keys.add(labTargetKey(target));
    }
    assert.equal(keys.size,4);
  }
  for (const bad of ['__proto__','constructor',null,{},42]) assert.equal(labTarget({sun:bad}).sun,'practice');
  assert.equal(labTarget(Object.create({sun:'carry'})).sun,'practice');
});

test('default routes use the canonical practice node, ignoring the Descent and omens, with stable report keys', () => {
  const { account: { chart: conquest, heroes: [s] } } = practiceCrew('yard');
  const g = { conquest, s }, before = structuredClone(g), keys = new Set();
  for (const { id, node } of LAB_BOSSES) {
    const target = { type: 'boss', boss: id, seed: 99, tier: 12, hp: 19 };
    const v = labVoyage(g, target);
    assert.equal(v.node, node.id);
    assert.equal(v.boss, id);
    assert.ok(playableVoyage(conquest, v));
    assert.deepEqual(v.omens, []);
    assert.equal(v.seed, 99);
    assert.equal(v.length, 0);
    assert.equal(v.first, false);
    assert.equal(v.tier, 12);
    assert.equal(v.drill, undefined);
    assert.equal(labTargetKey(target), labTargetKey({ ...target, hp: 1, distance: 3 }));
    keys.add(labTargetKey(target));
  }
  assert.equal(keys.size, LAB_BOSSES.length);
  assert.equal(labVoyage(g, {}).node, 'shelf.arrival');
  assert.equal(labVoyage(g, { type: 'empty' }).boss, null);
  assert.deepEqual(g, before);
  assert.equal(labVoyage({ conquest: newAccount().chart, s }, { type: 'boss', boss: 'pascal' }), null);
  const packs = [{ kind: 'votary', count: 3, trait: 'quick' }];
  assert.match(labTargetName({ packs }), /3 × Swift Gilded Votary/);
  assert.equal(labTargetKey({ packs }), labTargetKey(labTarget({ packs })));
  for (const override of [{ hp: 2 }, { seed: 2 }, { tier: 2 }, { distance: 9 }, { type: 'empty' }, { packs: [] }]) {
    assert.notEqual(labTargetKey({ packs }), labTargetKey({ packs, ...override }));
  }
});

test('a hidden pack multiplier cannot affect a dummy-only rotation or its comparison key',()=>{
  const base = { packs:[{kind:'dummy',count:2}], timer:10 };
  const fromPack = { ...base, hp:100 };
  const a = new Court(base), b = new Court(fromPack);
  assert.deepEqual(b.foes.map(e=>[e.hp,e.max]), a.foes.map(e=>[e.hp,e.max]));
  assert.equal(labTargetKey(fromPack), labTargetKey(base));
  assert.equal(labTarget(fromPack).hp,100);
});

test('a fresh pack resets old formation timers, scales life, places champions on the floor and rejects a 21st body', () => {
  for (const distance of [3, 6, 11]) {
    const target = { distance, hp: 12, packs: [{ kind: 'bellbearer', count: 20, trait: 'aegis' }] };
    const g = new Court(target);
    assert.deepEqual([g.nextGo, g.nextBlow, g.formT, g.lineCd.size, g.songCd.size, g.packs.size], [0, 0, 0, 0, 0, 0]);
    assert.equal(g.foes.length, 20);
    assert.equal(Math.hypot(g.foes[0].x - g.p.x, g.foes[0].z - g.p.z), distance);
    for (const e of g.foes) {
      assert.equal(e.trait, 'aegis');
      assert.equal(e.hp, 1200);
      assert.equal(e.hp, e.max);
      assert.equal(e.born, 0);
      assert.equal(e.xpk, 0);
      assert.equal(e.st, 'chase');
      assert.ok(onFloor(B, e.x, e.z, e.r));
      assert.ok(g.foes.every(f => f === e || Math.hypot(f.x - e.x, f.z - e.z) >= f.r + e.r));
    }
    assert.equal(addLabEnemies(g, target), 0);
    g.foes[0].dead = true;
    g.objective.returning++;
    assert.equal(addLabEnemies(g, target), 0);
    g.objective.returning--;
    assert.equal(addLabEnemies(g, target), 1);
    assert.equal(addLabEnemies(g, { type: 'boss', boss: 'pascal' }), 0);
  }
});

test('an empty court persists and can receive waves without a ship, campaign clear or double stop', () => {
  const target = { type: 'empty', packs: [{ kind: 'keeper', count: 2 }] };
  const g = new Court(target);
  g.updateEncounter(30);
  assert.equal(g.foes.length, 0);
  assert.equal(g.stops.length, 0);
  assert.equal(g.objective.labClear, false);
  assert.equal(addLabEnemies(g, target), 2);
  g.foes[0].dead = true;
  g.updateEncounter(10);
  assert.equal(g.stops.length, 0);
  g.foes[1].dead = true;
  g.updateEncounter(.1);
  g.updateEncounter(10);
  assert.deepEqual(g.stops, [['clear', g.s]]);
  assert.equal(g.objective.labClear, true);
  assert.equal(g.bossDead, false);
  assert.equal(g.s.clears, 0);
  assert.equal(g.p.flasks, 1);
  assert.equal(addLabEnemies(g, target), 2);
  assert.equal(g.objective.labClear, false);
  g.boss = {};
  assert.equal(addLabEnemies(g, target), 0);
  g.boss = null;
  g.practice = null;
  assert.equal(addLabEnemies(g, target), 0);
});

test('immortal dummies remain at 60% and out of formations, but record hit, harm and every bleed pulse', () => {
  const g = new Court({ packs: [{ kind: 'dummy', count: 3 }] });
  const [e] = g.foes;
  assert.equal(e.kind, 'votary');
  assert.equal(e.labDummy, true);
  assert.ok(anchored(e));
  assert.equal(e.hp, e.max * .6);
  g.st.execute = g.st.full = 10;
  const hit = g.hit(e, 50, { src: 'chain', knock: 45, lift: 9 });
  assert.equal(hit, 5000);
  g.harm(e, 230, 'applause');
  assert.deepEqual(g.damage, [5000, 230]);
  e.bleed = 4;
  for (let i = 0; i < 180; i++) {
    g.time = g.rt = i / 30;
    g.updateFoes(1 / 30);
    g.updateEncounter(1 / 30);
  }
  assert.equal(g.log('bleed').length, 8);
  assert.equal(g.damage.length, 10);
  assert.equal(e.st, 'rest');
  assert.equal(e.hp, e.max * .6);
  assert.deepEqual([e.x, e.z, e.y], [e.hx, e.hz, 0]);
  assert.equal(e.bleed, 0);
  assert.equal(g.packs.size, 0);
  assert.equal(g.stops.length, 0);
});
