import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Deck, foe } from './arena_deck.js';
import { startReport } from '../js/combat_report.js';
import { pickPath } from '../js/paths.js';
import { makeItem, statsOf } from '../js/items.js';
import { pathSet } from '../js/set_catalogue.js';
import { setRank } from '../js/set_effects.js';
import { ARENA_SETS } from '../js/arena_sets.js';
import { trialGear, trialOf } from '../js/trials.js';

// Equip real pieces and recalculate the set counts. Keep Deck's fixed
// weapon and zero critical chance so damage comparisons are deterministic.
function dress(g, id, count) {
  const pieces = pathSet(id).pieces.filter(p => !g.s.gear[p.slot]?.set);
  assert.ok(pieces.length >= count);
  for (const piece of pieces.slice(0, count)) g.s.gear[piece.slot] = makeItem(12, 2, null, null, piece);
  sync(g);
}
function sync(g) {
  g.st.sets = statsOf(g.s.gear, {}, 1).sets;
  g.syncArena();
}
function setup(id, pieces = 4, stars = 0, foes) {
  const g = new Deck(pathSet(id).path, stars, foes);
  dress(g, id, pieces);
  startReport(g, 'Practice');
  return g;
}
function swing(g, n = 1) {
  for (let i = 0; i < n; i++) { g.cast('attack'); g.tick(.68); }
}
function roll(g) {
  assert.ok(g.startDodge());
  g.tick(.5);
  g.in.ground = g.foes[0];
}
function brace(g) {
  g.cast('fissure');
  g.hurt(100, g.foes[0]);
  g.tick(.62);
}
const count = (g, id) => g.report.pathSets?.[id] ?? 0;
const badge = (g, id) => g.buffs().find(row => row.id === id);
const damage = (g, id) => g.log(id).map(h => h.damage);

test('the six practice outfits fit, count only on their path and admit their partner’s three-piece bonus', () => {
  assert.equal(ARENA_SETS.length, 6);
  for (const { id, path } of ARENA_SETS) {
    const g = new Deck(path);
    assert.equal(trialOf(id).path, path);
    g.s.gear = trialGear(id, 12);
    sync(g);
    assert.equal(setRank(g, id), 4);
    const other = ARENA_SETS.find(s => s.path === path && s.id !== id);
    dress(g, other.id, 3);
    assert.equal(setRank(g, other.id), 3);
    assert.equal(setRank(g, id), 4);
    pickPath(g.s, path === 'castellan' ? 'revenant' : 'castellan');
    sync(g);
    assert.equal(setRank(g, id), 0);
    assert.equal(setRank(g, other.id), 0);
    assert.equal(g.p.arena.outfit[id], undefined);
  }
});

test('Sunkeep walls protect only in reach and the early brace unlocks at three pieces', () => {
  for (const n of [1, 2, 3]) {
    const g = setup('sunkeep', n);
    brace(g);
    swing(g);
    assert.equal(count(g, 'sunkeep'), +(n >= 2));
    assert.equal(!!badge(g, 'sunkeep'), n >= 2);
    g.cast('attack');
    g.hurt(100, g.foes[0]);
    assert.equal(g.p.hp, [0, 860, 880, 928][n]);
    g.p.inv = 0;
    g.p.x = 8;
    g.hurt(100, g.foes[0]);
    assert.equal(g.p.hp, [0, 760, 780, 828][n]);
    g.tick(5.2, 30);
    assert.ok(!badge(g, 'sunkeep'));
  }
});

test('Sunkeep requires a second Reprisal in the walls before piercing the back line', () => {
  const g = setup('sunkeep', 4, 0, [foe(), foe(0, 8)]);
  brace(g);
  swing(g);
  assert.equal(g.log('sunkeep').length, 0);
  g.cast('attack');
  g.hurt(100, g.foes[0]);
  g.tick(.56);
  assert.equal(count(g, 'sunkeep'), 2);
  assert.deepEqual(damage(g, 'sunkeep'), [220, 220]);
  assert.ok(g.log('sunkeep').every(h => h.proc && h.guard === 3 && !h.arena));
  assert.equal(g.report.outgoing.sunkeep.damage, 440);
});

test('a lance fires once per roll, pierces the line and grants at most one seal', () => {
  for (const n of [2, 3]) {
    const g = setup('breach', n, 8, [foe(), foe(0, -3), foe(0, -12)]);
    roll(g);
    assert.ok(badge(g, 'breach'));
    g.cast('rampart');
    g.tick(.7);
    assert.deepEqual(damage(g, 'breach'), [150, 150]);
    assert.equal(g.p.arena.seals, +(n === 3));
    assert.equal(count(g, 'breach'), 1);
    assert.ok(!badge(g, 'breach'));
  }
});

test('an unprimed Breach lance spends only its own seal, even after learning Paired Keys', () => {
  for (const stars of [0, 8, 32]) {
    const g = setup('breach', 4, stars);
    roll(g);
    g.cast('fissure');
    g.tick(.95);
    assert.deepEqual(damage(g, 'breach'), [150, 170]);
    assert.deepEqual(damage(g, 'reprisal'), [210]);
    assert.equal(g.p.arena.seals, 0);
    assert.equal(count(g, 'breach'), 1);
  }
});

test('Breach keeps the swing seal and spends both on the first unwarded lance impact', () => {
  const g = setup('breach', 4, 32);
  dress(g, 'sunkeep', 3);
  brace(g);
  swing(g);
  assert.equal(g.p.arena.seals, 1);
  assert.equal(count(g, 'sunkeep'), 0);
  roll(g);
  const front = foe(0, g.p.z - .65);
  front.ward = () => 0;
  g.foes.push(front);
  g.p.cds.fissure = 0;
  g.cast('fissure');
  g.tick(.95);
  assert.deepEqual(damage(g, 'breach'), [150, 600]);
  assert.deepEqual(damage(g, 'reprisal'), [420, 320]);
  assert.equal(g.p.arena.keep.z, g.foes[0].z);
  assert.equal(count(g, 'sunkeep'), 1);
  assert.equal(g.p.arena.seals, 0);
});

test('a lance cannot spend on a parry, an expired load or a mid-cast outfit swap', () => {
  for (const mode of ['parry', 'late', 'swap']) {
    const g = setup('breach');
    roll(g);
    if (mode === 'parry') g.foes[0].ward = () => 0;
    if (mode === 'late') g.tick(2.6);
    g.cast('fissure');
    if (mode === 'swap') {
      const boots = g.s.gear.boots;
      delete g.s.gear.boots;
      sync(g);
      g.s.gear.boots = boots;
      sync(g);
    }
    g.tick(.6);
    assert.equal(count(g, 'breach'), +(mode === 'parry'));
    assert.equal(g.log('breach').length + g.log('reprisal').length, 0);
  }
});

test('Roseglass spends just one flower per swing and opens fresh cuts at three pieces', () => {
  for (const n of [2, 3]) {
    const g = setup('roseglass', n, 0, [foe(-.5), foe(.5)]);
    swing(g, 2);
    g.cast('whirl');
    g.tick(.4);
    assert.equal(badge(g, 'roseglass').n, 2);
    swing(g);
    assert.equal(badge(g, 'roseglass').n, 1);
    assert.deepEqual(damage(g, 'roseglass'), [150, 150]);
    assert.equal(count(g, 'roseglass'), 1);
    for (const e of g.foes) {
      assert.equal(g.p.arena.cuts.get(e).n, n === 3 ? 2 : 1);
      assert.equal(e.bleed, n === 3 ? 4 : 0);
    }
  }
});

test('only a full rose echoes and an expired flower cannot be shattered', () => {
  for (const mode of ['single', 'double', 'expired']) {
    const g = setup('roseglass');
    swing(g, mode === 'single' ? 2 : 3);
    g.cast('chain');
    g.tick(.7);
    if (mode === 'expired') g.tick(4, 30);
    swing(g);
    g.tick(.3);
    assert.deepEqual(damage(g, 'roseglass'), mode === 'single' ? [150] : mode === 'double' ? [150, 260] : []);
    assert.equal(count(g, 'roseglass'), +(mode !== 'expired'));
  }
});

test('Loom threads demand an existing cut, hit the full row once and only haul lesser foes at three pieces', () => {
  for (const n of [2, 3]) {
    const g = setup('loom', n, 0, [foe(), foe(0, 3), foe(0, 7, 'votary')]);
    swing(g);
    assert.equal(count(g, 'loom'), 0);
    swing(g);
    assert.equal(count(g, 'loom'), 1);
    assert.deepEqual(damage(g, 'loom'), [100, 100, 100]);
    assert.ok(g.log('loom').every(h => h.guard === n - 1));
    assert.equal(g.foes[0].z, 2);
    assert.equal(g.foes[2].z < 5, n === 3);
  }
});

test('The Red Loom reverses spin, hook and sword at four pieces, including a simultaneous Roseglass harvest', () => {
  const g = setup('loom');
  dress(g, 'roseglass', 3);
  swing(g);
  assert.equal(g.p.arena.cuts.size, 0);
  g.cast('chain');
  g.tick(.66);
  assert.equal(g.p.arena.cuts.get(g.foes[0]).n, 1);
  g.in.whirl = true;
  g.cast('whirl');
  g.tick(.59);
  g.in.whirl = false;
  g.tick(.04);
  assert.equal(g.p.arena.cuts.get(g.foes[0]).n, 3);
  assert.equal(g.log('harvest').length, 0);
  swing(g);
  assert.deepEqual(damage(g, 'harvest'), [330]);
  assert.equal(count(g, 'loom'), 1);
  assert.ok(badge(g, 'roseglass'));
  swing(g);
  assert.equal(count(g, 'roseglass'), 1);
  assert.equal(g.log('harvest').length, 1);
});

test('each striking shade calls a single moon, the third piece draws foes and the backstroke cannot double the reward', () => {
  for (const n of [2, 3]) {
    const g = setup('parallax', n, 8);
    roll(g);
    const light = foe(2, 4, 'votary');
    g.foes.push(light);
    swing(g);
    g.tick(.3);
    assert.equal(count(g, 'parallax'), 1);
    assert.equal(light.x < 2, n === 3);
    assert.deepEqual(damage(g, 'parallax'), n === 3 ? [130, 130] : [130]);
  }
});

test('Twin Moons pair two independent commands at rank one, and forget the first after four seconds', () => {
  for (const late of [false, true]) {
    const g = setup('parallax');
    roll(g);
    swing(g);
    assert.ok(badge(g, 'parallax'));
    g.tick(late ? 4.1 : 1.65, 30);
    roll(g);
    swing(g);
    assert.equal(count(g, 'parallax'), 2);
    assert.deepEqual(damage(g, 'parallax'), late ? [130, 130] : [130, 130, 290]);
    assert.equal(!!badge(g, 'parallax'), late);
  }
});

test('lanterns light once per waiting shade, pulse exactly four times and follow the hero from three pieces', () => {
  for (const n of [2, 3]) {
    const g = setup('wake', n);
    roll(g);
    g.p.z = 3;
    g.cast('whirl');
    g.tick(.38);
    g.cast('whirl');
    g.tick(.37);
    assert.equal(count(g, 'wake'), 1);
    assert.equal(g.p.arena.shades.length, 1);
    assert.ok(badge(g, 'wake'));
    g.p.z = 10;
    g.foes.push(foe(0, 11));
    g.tick(1.4);
    assert.deepEqual(damage(g, 'wake'), [55, 55, 55, 55]);
    assert.equal(g.log('wake').at(-1).e, g.foes[n - 2]);
    assert.ok(!badge(g, 'wake'));
  }
});

test('a full Procession reserves shades for a real spin hit and commands both, even at low frame rate', () => {
  for (const fps of [30, 60, 120]) {
    const g = setup('wake', 4, 32);
    dress(g, 'parallax', 3);
    roll(g);
    g.in.ground = { x: 0, z: -.5 };
    g.cast('leap');
    g.tick(.78, fps);
    g.in.ground = g.foes[0];
    swing(g);
    assert.equal(g.p.arena.shades.length, 2);
    g.foes[0].ward = () => 0;
    g.cast('whirl');
    g.tick(.4, fps);
    assert.equal(count(g, 'wake'), 0);
    delete g.foes[0].ward;
    g.cast('whirl');
    g.tick(.4, fps);
    assert.equal(g.p.arena.shades.length, 0);
    assert.equal(count(g, 'wake'), 2);
    assert.equal(count(g, 'parallax'), 2);
    g.fx.clear();
    g.tick(2, fps);
    assert.deepEqual(damage(g, 'afterblade'), [205, 205, 115, 115, 330]);
    assert.deepEqual(damage(g, 'wake'), [55, 55, 55, 55, 55, 55, 55, 200, 55, 200]);
    assert.deepEqual(damage(g, 'parallax'), [130, 130]);
  }
});

test('replacing the same set slot or leaving the path extinguishes pending lanterns and crescents', () => {
  for (const mode of ['gear', 'path']) {
    const g = setup('wake');
    dress(g, 'parallax', 3);
    roll(g);
    g.p.z = 3;
    g.cast('whirl');
    g.tick(.1);
    assert.equal(count(g, 'wake'), 1);
    assert.equal(count(g, 'parallax'), 1);
    if (mode === 'path') {
      pickPath(g.s, 'bloodletter');
      sync(g);
      pickPath(g.s, 'revenant');
    } else {
      const piece = pathSet('wake').pieces[0];
      g.s.gear[piece.slot] = makeItem(12, 2, null, null, piece);
    }
    sync(g);
    g.tick(2.2);
    assert.deepEqual(damage(g, 'wake'), []);
    assert.deepEqual(damage(g, 'parallax'), []);
    assert.ok(!badge(g, 'wake'));
  }
});

test('simultaneous Twin Moons pair once, even if a stat recalculation occurs between the roll and leap', () => {
  const g = setup('parallax', 4, 32);
  roll(g);
  sync(g);
  g.in.ground = { x: 0, z: -.5 };
  g.cast('passage');
  g.tick(.8);
  g.in.ground = g.foes[0];
  g.cast('palecutter');
  g.tick(1.4);
  assert.equal(count(g, 'parallax'), 2);
  assert.deepEqual(damage(g, 'parallax'), [130, 130, 290]);
  assert.ok(!badge(g, 'parallax'));
});

test('an old spinning blade cannot call a shade left after its cast began', () => {
  const g = setup('wake');
  g.foes[0].ward = () => 0;
  const spin = g.cast('whirl');
  g.tick(.38);
  roll(g);
  delete g.foes[0].ward;
  g.hit(g.foes[0], .7, { src: 'whirl', arena: spin });
  g.tick(.6);
  assert.equal(count(g, 'wake'), 0);
  assert.equal(g.p.arena.shades.length, 1);
});

test('unequipping the Garden after shattering a double rose cancels only its delayed burst', () => {
  const g = setup('roseglass');
  swing(g, 3);
  g.cast('whirl');
  g.tick(.4);
  g.cast('attack');
  g.tick(.25);
  assert.deepEqual(damage(g, 'roseglass'), [150]);
  delete g.s.gear.amulet;
  sync(g);
  g.tick(.6);
  assert.deepEqual(damage(g, 'roseglass'), [150]);
});
