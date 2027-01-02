// Fights on a planned level: the floor underfoot, the way round its walls, and what its plan says about who waits where.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { decode } from '../js/editor/storage.js';
import { buildPlanned, plannedStage } from '../js/plan_stages.js';
import { FightFloor } from '../js/fight_floor.js';
import { courtRoom, mainRoad, openRing, playSite, posted, wavesOf } from '../js/hall_plan.js';
import { stagesFor } from '../js/realm_stages.js';

// The painter's canvas is not needed to see where somebody stands
const nothing = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 100 : k === 'data' ? new Uint8ClampedArray(4) : nothing()), apply: () => nothing(), set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => nothing(), style: {} }) };
const { HallFights } = await import('../js/hall_fights.js'); // it wants that canvas

// as the game builds them: a hall may narrow or move a room of its plan
const levels = [];
for (const { slug } of stagesFor('lamps')) {
  const stage = plannedStage('lamps', slug), doc = decode(JSON.parse(readFileSync(new URL('../' + stage.plan, import.meta.url), 'utf8')));
  const lay = buildPlanned(doc, await stage.hall(), { seed: 1321, realm: 'lamps', stage: slug });
  levels.push({ slug, lay, paths: new FightFloor(lay), item: (type) => lay.plan.items.find((i) => i.type === type) });
}

test('the floor of a fight lies as high as the floor of the level', () => {
  for (const { slug, lay, paths } of levels)
    for (const p of lay.P) assert.ok(Math.abs(paths.height(p.x, p.z) - lay.ground(p.x, p.z)) < 0.1, slug + ' ' + p.id);
});

test('there is a way from the start to the court, and from the court to the way out', () => {
  for (const { slug, lay, paths, item } of levels) {
    const court = lay.P[courtRoom(lay)], start = item('start'), exit = item('exit'), field = paths.field(court.x, court.z, 2000);
    for (const q of [start, exit]) {
      assert.ok(field.far(q.x, q.y) < Infinity, slug + ' ' + q.id);
      let at = { x: q.x, z: q.y };
      for (let n = 0; n < 400 && Math.hypot(at.x - court.x, at.z - court.z) > 6; n++) {
        const to = field.step(at.x, at.z);
        assert.ok(to && paths.clear(at.x, at.z, to.x, to.z, 1.5), slug + ' step from ' + q.id);
        at = to;
      }
      assert.ok(Math.hypot(at.x - court.x, at.z - court.z) <= 6, slug + ' arrives from ' + q.id);
    }
  }
});

test('the main route of each plan leads from its start to its court', () => {
  for (const { slug, lay, item } of levels) {
    const road = mainRoad(lay, lay.room(item('start').x, item('start').y), courtRoom(lay));
    assert.ok(road.length > 2, slug);
    for (let k = 1; k < road.length; k++) assert.ok(lay.B.some((b) => b.way === 'main' && [b.a, b.b].includes(road[k - 1]) && [b.a, b.b].includes(road[k])), slug);
  }
});

test('the court of a duel is the room its boss stands in, with room for the ring', () => {
  for (const { slug, lay, paths, item } of levels) {
    const boss = item('boss'), i = courtRoom(lay);
    if (!boss) continue;
    assert.equal(lay.P[i].id, boss.parent, slug);
    const ring = openRing(paths, lay, i, lay.P[i]);
    assert.ok(ring.r > 15, slug + ' ring ' + ring.r);
  }
});

test('everybody who waits has floor underfoot, and waves are kept for the court', () => {
  for (const { slug, lay, paths } of levels) {
    const list = posted(lay);
    assert.ok(list.length > 0, slug);
    for (const q of list) assert.ok(q.room >= 0 && paths.foothold(q.x, q.z) >= 0, slug + ' ' + q.kind);
    const total = lay.foes.reduce((n, q) => n + (q.count || 1), 0), waves = wavesOf(lay, courtRoom(lay)).flat().length;
    assert.ok(list.length + waves <= total, slug);
  }
});

test('only a planned level can be opened for play', () => {
  assert.equal(playSite(new URLSearchParams('play=lamps&stage=warrant')).boss, 'snuffer');
  assert.equal(playSite(new URLSearchParams('play=lamps&stage=nowhere')), null);
  assert.equal(playSite(new URLSearchParams('explore=lamps&stage=warrant')), null);
});

test('every chest can be walked up to once the secret doors are open', () => {
  for (const { slug, lay, item } of levels) {
    assert.ok(lay.chests.length > 0, slug);
    for (const d of lay.doors()) lay.open(d.door);
    const paths = new FightFloor(lay), start = item('start'), field = paths.field(start.x, start.y, 3000);
    for (const q of lay.chests) {
      let near = Infinity;
      for (const k of field.cost.keys()) { const m = paths.middle(k); near = Math.min(near, Math.hypot(m.x - q.x, m.z - q.y)); }
      assert.ok(near < 1.9, `${slug} ${q.id} ${near}`); // it opens at 2.2 m
    }
  }
});

test('only a fight right beside a chest keeps it shut', () => {
  const said = [], g = Object.create(HallFights(class { active(e) { return !e.dead && e.st !== 'idle'; } }).prototype);
  Object.assign(g, { paths: { clear: () => true }, ui: { toast: (t) => said.push(t) } });
  const chest = { x: 0, z: 0, v: 1 }, guard = { x: 4, z: 0, plat: 1, st: 'chase' };
  g.foes = [{ x: 4, z: 0, plat: 1, st: 'idle' }, { x: 30, z: 0, plat: 1, st: 'chase' }];
  assert.equal(g.guarded(chest), false);
  g.foes.push(guard);
  assert.equal(g.guarded(chest), true);
  assert.equal(g.guarded(chest), true);
  assert.equal(said.length, 1); // told once, not every frame
  guard.dead = true;
  assert.equal(g.guarded(chest), false);
});
