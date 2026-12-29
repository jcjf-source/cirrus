import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES, gate, record, voyage } from '../js/atlas.js';
import { MYTHICS, SETS, makeItem, makeSignature, makeTrophy } from '../js/items.js';
import { decode, newAccount, fresh } from '../js/saves.js';
import { localNodes, lootRoute, pinProgress, piecePool } from '../js/loot_pin.js';
import { pathSet } from '../js/set_catalogue.js';
import { huntReward } from '../js/set_hunts.js';
import { ROLL_TARGETS } from '../js/gear_family.js';

const first = () => {
  const a = newAccount();
  return { a, c: a.chart, s: a.heroes[0] };
};

function follow(key) {
  const { a, c, s } = first();
  const visited = new Set();
  for (;;) {
    const route = lootRoute(c, key);
    assert.ok(route, key);
    const { source, next, relight } = route;
    assert.equal(gate(c, next), '', key + ' points to a lock');
    assert.ok(!visited.has(next.id), key + ' repeats ' + next.id);
    visited.add(next.id);
    const v = voyage(c, s, next, s.best, relight, 1);
    assert.ok(v);
    if (source === next) return { a, c, s, v, route, visited };
    assert.equal(v.sun, 'carry');
    Object.assign(s, v, { first: false });
    record(c, s);
  }
}

test('every visible goal has a finite sequence of open voyages from a new campaign', () => {
  for (const n of localNodes.filter(n => n.key !== 'secret')) {
    for (const kind of n.boss ? ['signature', 'trophy', 'set'] : ['set']) {
      const { v } = follow(kind + '/' + n.id);
      assert.equal(v.node, n.id);
      const relight = kind === 'trophy' || (kind === 'set' && !['a', 'b'].includes(n.key));
      assert.equal(v.sun, relight ? 'relight' : 'carry');
    }
  }
  for (const m of MYTHICS) {
    const { v } = follow('power/' + m.id);
    assert.equal(v.sun, 'carry');
    assert.ok(v.boss || v.node.endsWith('.arrival'));
  }
});

test('every specific item has an open, finite route whose source can drop that item', () => {
  for (const [key, target] of ROLL_TARGETS) {
    const { route, v } = follow('piece/' + key);
    assert.equal(route.piece, key);
    assert.equal(route.key, 'piece/' + key);
    const suit = pathSet(target.set);
    if (suit) {
      assert.equal(route.kind, 'path');
      assert.equal(route.id, suit.id);
      const hero = { ...fresh(suit.job), lootPin:route.key };
      assert.equal(huntReward(hero,route.source).name,target.name);
      assert.equal(v.sun,'carry');
    } else if (target.set) {
      assert.equal(route.kind, 'set');
      assert.equal(route.source.set, target.set);
      assert.equal(v.sun, ['a', 'b'].includes(route.source.key) ? 'carry' : 'relight');
    } else {
      assert.equal(route.kind, 'power');
      assert.equal(route.id, target.id);
      assert.equal(v.sun, 'carry');
    }
  }
  const { c } = first();
  for (const key of ['piece/', 'piece/unknown', 'piece/constructor', 'piece/myth.horizon/extra', 'piece/set.storm.sword.0']) {
    assert.equal(lootRoute(c, key), null);
  }
  assert.equal(lootRoute(c, 'piece/myth.applause').source.id, 'shelf.arrival');
  assert.equal(lootRoute(c, 'piece/set.vigil.ring.0').source.id, 'orchards.hunt');
  c.records['shelf.clue'] = 1;
  assert.equal(lootRoute(c, 'piece/myth.applause').source.id, 'shelf.secret');
  assert.equal(lootRoute(c, 'piece/set.vigil.ring.0').source.id, 'shelf.secret');
});

test('a set piece follows the best open odds and then the shortest approach without mutating the crew', () => {
  const { c } = first();
  const pin = () => {
    const before = JSON.stringify(c);
    const { next, relight } = lootRoute(c, 'piece/set.condemned.boots.0');
    assert.equal(JSON.stringify(c), before);
    return [next.id, relight];
  };
  assert.deepEqual(pin(), ['shelf.arrival', true]);
  c.records['shelf.watch'] = 1;
  assert.deepEqual(pin(), ['shelf.a', false]);
  c.records['shelf.a'] = 1;
  assert.deepEqual(pin(), ['shelf.a', true]);
  c.records['shelf.b'] = 1;
  c.records['shelf.ruler'] = 1;
  c.records['orchards.watch'] = 1;
  const storm = lootRoute(c, 'piece/set.storm.gloves.0');
  assert.equal(storm.next.id, 'orchards.a');
  assert.equal(storm.relight, false);
});

test('specific pins count matching pieces once across storage and fall back to copies when the rules change', () => {
  const { a, c, s } = first();
  const piece = 'myth.horizon';
  const blade = () => makeItem(20, 3, null, MYTHICS.find(m => m.id === 'horizon'));
  s.gear.sword = blade();
  s.bag.push(blade(), { ...blade(), rarity: 2 });
  s.parcel.push(blade());
  s.gear.sword.st = s.parcel[0].st = { crit: 0.1, aspd: 0.1 };
  s.bag[0].st = { loh: 2 };
  s.lootPin = 'piece/' + piece;
  const rule = { piece, slot: 'sword', rarity: 3, needed: 1, stats: ['crit'], minimum: 0 };
  s.wanted = { ...rule, also: [{ ...rule, stats: ['aspd'] }, { ...rule, piece: undefined, stats: ['loh'] }] };
  const saved = decode(JSON.stringify(a)).heroes[0];
  const route = lootRoute(c, saved.lootPin);
  assert.equal(pinProgress(saved, route).title, 'Horizon');
  assert.equal(pinProgress(saved, route).status, '2 wanted matches');
  saved.parcel = [];
  assert.equal(pinProgress(saved, route).status, '1 wanted match');
  delete saved.wanted;
  assert.equal(pinProgress(saved, route).status, '2 owned');
  const set = lootRoute(c, 'piece/set.condemned.sword.0');
  assert.equal(pinProgress(saved, set).status, '0 owned');
  saved.bag.push(...SETS[0].pieces.map(p => makeItem(24, 2, null, null, p)));
  assert.equal(pinProgress(saved, set).status, '1 owned');
});

test('a set hunt explains missing-piece priority before another copy can drop', () => {
  const { s } = first(), piece = 'set.condemned.sword.0';
  const [sword, helm, chest, boots] = SETS[0].pieces.map(p => makeItem(20, 2, null, null, p));
  assert.equal(piecePool(s, 'myth.horizon'), null);
  assert.deepEqual(piecePool(s, piece), { count: 4, eligible: true });
  s.gear.sword = sword;
  assert.deepEqual(piecePool(s, piece), { count: 3, eligible: false });
  s.parcel.push(helm, chest);
  assert.deepEqual(piecePool(s, piece), { count: 1, eligible: false });
  assert.deepEqual(piecePool(s, 'set.condemned.boots.0'), { count: 1, eligible: true });
  s.bag.push(boots);
  assert.deepEqual(piecePool(s, piece), { count: 4, eligible: true });
});

test('the shortest branch opens a ruler, both duels open a bounty and sets follow their actual odds', () => {
  const { c } = first();
  for (const k of ['arrival', 'east', 'tide']) c.records['shelf.' + k] = 1;
  assert.equal(lootRoute(c, 'trophy/shelf.ruler').next.id, 'shelf.b');
  const { visited } = follow('signature/orchards.hunt');
  for (const id of ['shelf.ruler', 'orchards.a', 'orchards.b']) assert.ok(visited.has(id));
  assert.equal(lootRoute(c, 'set/shelf.b').relight, false);
  c.records['shelf.b'] = 1;
  assert.equal(lootRoute(c, 'set/shelf.b').relight, true);
  assert.equal(lootRoute(c, 'signature/shelf.b').relight, false);
});

test('a power can be followed anonymously until the clue opens the court', () => {
  const { c } = first();
  for (const key of [undefined, {}, [], 7, 'power/', 'power/unknown', 'power/__proto__', 'set/constructor',
    'trophy/shelf.a/other', 'signature/lamps.ruler', 'trophy/lamps.ruler', 'trophy/beyond.below',
    'set/lamps.arrival', 'set/shelf.secret', 'signature/shelf.arrival', 'trophy/shelf.secret']) {
    assert.equal(lootRoute(c, key), null);
  }
  assert.equal(lootRoute(c, 'power/applause').source.id, 'shelf.arrival');
  c.records['shelf.clue'] = 1;
  assert.equal(lootRoute(c, 'power/applause').source.id, 'shelf.secret');
  assert.equal(lootRoute(c, 'trophy/shelf.secret').relight, true);
});

test('a v2 pin follows its hero only and includes the hold, equipped pieces and remembered powers', () => {
  const { a, c, s } = first();
  const set = SETS.find(q => q.id === NODES['shelf.a'].set);
  s.lootPin = 'signature/shelf.a';
  s.parcel.push(makeSignature(8, 'pascal'));
  s.bag.push(makeTrophy(6, 'pascal'));
  const [one, ...rest] = set.pieces;
  s.gear[one.slot] = makeItem(3, 2, null, null, one);
  s.parcel.push(...rest.map(p => makeItem(3, 2, null, null, p)));
  s.codex.daybreak = 1;
  a.heroes.push(fresh());
  const [h, other] = decode(JSON.stringify(a)).heroes;
  assert.equal(h.lootPin, s.lootPin);
  assert.equal(other.lootPin, undefined);
  const status = key => pinProgress(h, lootRoute(c, key)).status;
  assert.equal(status(h.lootPin), 'Owned');
  assert.equal(status('power/daybreak'), 'Remembered');
  assert.match(status('trophy/shelf.a'), /Best/);
  assert.equal(status('set/shelf.a'), 'Complete set');
  h.parcel.pop();
  assert.equal(status('set/shelf.a'), '3/4 pieces');
});
