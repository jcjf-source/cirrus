// Fights on a planned level: the floor underfoot, the way round its walls, and what its plan says about who waits where.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { decode } from '../js/editor/storage.js';
import { levelFrom } from '../js/plan_level.js';
import { plannedStage } from '../js/plan_stages.js';
import { FightFloor } from '../js/fight_floor.js';
import { courtRoom, openRing, playSite, posted, wavesOf } from '../js/hall_plan.js';
import { stagesFor } from '../js/realm_stages.js';

const levels = stagesFor('lamps').map(({ slug }) => {
  const doc = decode(JSON.parse(readFileSync(new URL('../' + plannedStage('lamps', slug).plan, import.meta.url), 'utf8')));
  const lay = levelFrom(doc, { realm: 'lamps' });
  lay.planned = slug;
  return { slug, lay, paths: new FightFloor(lay), item: (type) => doc.items.find((i) => i.type === type) };
});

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

test('the court of a duel is the room its boss stands in, with room for the ring', () => {
  for (const { slug, lay, paths, item } of levels) {
    const boss = item('boss'), i = courtRoom(lay);
    if (!boss) continue;
    assert.equal(lay.P[i].id, boss.parent, slug);
    const ring = openRing(paths, lay, i, { x: boss.x, z: boss.y });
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
