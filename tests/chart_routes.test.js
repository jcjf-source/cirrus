import test from 'node:test';
import assert from 'node:assert/strict';
import { chart, gate, NODES, REGIONS } from '../js/atlas.js';
import { chartName, neighbour, opensAfter, suggestedCourse } from '../js/chart_routes.js';
import { localNodes, pathTo } from '../js/loot_pin.js';

test('chart previews both branches, the gate, the hunt and the next realm only when newly reachable', () => {
  const c = chart();
  const preview = key => opensAfter(c, NODES['shelf.' + key]).map(n => chartName(c, n));
  assert.deepEqual(preview('arrival'), ['Fountain Court', 'Honour Guard']);
  assert.deepEqual(preview('a'), []);
  assert.deepEqual(c.records, {});
  for (const key of ['arrival', 'west', 'watch', 'east', 'tide']) c.records['shelf.' + key] = 1;
  assert.deepEqual(preview('a'), ['The Stair of Guests']);
  assert.deepEqual(preview('b'), ['The Stair of Guests']);
  c.records['shelf.a'] = 1;
  assert.deepEqual(preview('b'), ['Dame Parasol']);
  assert.deepEqual(preview('gate'), ['Aurelienne']);
  c.records['shelf.gate'] = 1;
  assert.deepEqual(preview('ruler'), ['Still Water', 'First Harvest']);
  c.records['shelf.ruler'] = 1;
  assert.deepEqual(preview('ruler'), []);
  assert.deepEqual(preview('clue'), ['Hidden court']);
  assert.equal(chartName(c, NODES['shelf.secret']), 'Hidden court');
  c.records['shelf.clue'] = 1;
  assert.equal(chartName(c, NODES['shelf.secret']), 'The Other Guest');
  assert.deepEqual(opensAfter(chart({ practice: true }), NODES['shelf.arrival']), []);
});

test('following a locked court ends at the correct site without disclosing hidden names', () => {
  for (const goal of localNodes) {
    const c = chart();
    for (let i = 0; gate(c, goal); i++) {
      assert.ok(i < localNodes.length, goal.id);
      if (goal.key === 'secret') assert.equal(chartName(c, goal), 'Hidden court');
      const [next] = pathTo(c, goal);
      assert.ok(next && !gate(c, next) && !c.records[next.id]);
      c.records[next.id] = 1;
    }
    assert.equal(pathTo(c, goal)[0], goal);
    assert.notEqual(chartName(c, goal), 'Hidden court');
    if (goal.key === 'hunt') {
      for (const node of REGIONS[goal.realm].filter(n => n.type === 'Duel')) assert.ok(c.records[node.id]);
    }
  }
});

test('a first clear follows the chosen branch without changing the gate or ruler priorities', () => {
  for (const realm of ['shelf', 'orchards']) {
    for (const [first, second] of [[['west','watch','a'], ['east','tide','b']], [['east','tide','b'], ['west','watch','a']]]) {
      const c = chart();
      if (realm === 'orchards') c.records['shelf.ruler'] = 1;
      const id = key => realm + '.' + key;
      const finish = key => {
        const node = id(key);
        c.records[node] = 1;
        return suggestedCourse(c, { realm, node, finished: true }, { node, result: 'clear', firstClear: true }).id;
      };
      assert.equal(finish('arrival'), id('west'));
      for (const branch of [first, second]) {
        assert.equal(finish(branch[0]), id(branch[1]));
        assert.equal(finish(branch[1]), id(branch[2]));
        assert.equal(finish(branch[2]), id('gate'));
      }
      assert.equal(finish('gate'), id('ruler'));
      assert.equal(finish('ruler'), realm === 'shelf' ? 'orchards.arrival' : id('hunt'));
      assert.equal(finish('clue'), id('secret'));
    }
  }
});

test('old reports and cleared destinations never redirect the chart away from the main route', () => {
  const c = chart(), node = 'shelf.clue';
  c.records['shelf.ruler'] = c.records[node] = 1;
  const hero = { node, realm: 'shelf', finished: true };
  const clear = { node, firstClear: true, result: 'clear' };
  const next = NODES['orchards.arrival'];
  for (const report of [null, { ...clear, firstClear: false }, { ...clear, result: 'live' }, { ...clear, node: 'shelf.west' }])
    assert.equal(suggestedCourse(c, hero, report), next);
  assert.equal(suggestedCourse(c, { ...hero, finished: false }, clear), next);
  assert.equal(suggestedCourse(c, hero, clear), NODES['shelf.secret']);
  c.records['shelf.secret'] = 1;
  assert.equal(suggestedCourse(c, hero, clear), next);
});

test('map arrows respect the positions on screen, including portrait and empty edges', () => {
  const points = [[50, 5], [20, 20], [80, 20], [20, 39], [80, 39]]
    .map(([left, top]) => ({ left, top }));
  assert.equal(neighbour(points, 0, 'ArrowLeft'), 1);
  assert.equal(neighbour(points, 0, 'ArrowRight'), 2);
  assert.equal(neighbour(points, 1, 'ArrowDown'), 3);
  assert.equal(neighbour(points, 3, 'ArrowRight'), 4);
  assert.equal(neighbour(points, 4, 'ArrowUp'), 2);
  assert.equal(neighbour(points, 0, 'ArrowUp'), -1);
  assert.equal(neighbour(points, 0, 'Tab'), -1);
});
