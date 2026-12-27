import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES, gate, record, voyage } from '../js/atlas.js';
import { MYTHICS, SETS, makeItem, makeSignature, makeTrophy } from '../js/items.js';
import { decode, newAccount, fresh } from '../js/saves.js';
import { localNodes, lootRoute, pinProgress } from '../js/loot_pin.js';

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
