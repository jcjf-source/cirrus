// The grey levels as stages of Explore: what is drawn on the review page must also stand on the floor of the game.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
// a finished hall paints its stone on a canvas, which is not there and not needed here
const nothing = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 100 : k === 'data' ? new Uint8ClampedArray(4) : nothing()), apply: () => nothing(), set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => nothing(), style: {} }) };
import { decode } from '../js/editor/storage.js';
import { buildPlanned, plannedStage } from '../js/plan_stages.js';
import { labelOf, stageOf, stagesFor } from '../js/realm_stages.js';
import { PALETTES } from '../js/data.js';

const root = fileURLToPath(new URL('..', import.meta.url)), read = (path) => readFileSync(join(root, path), 'utf8');
const GREY = { lamps: ['vigil', 'spindle', 'processional', 'warrant'], stair: ['first-breath', 'rehearsal', 'open-book', 'choir-loft', 'bell-walk', 'pendulum', 'belfry', 'final-refrain', 'citadel', 'warrant', 'silent-keys', 'behind-the-veil'] };
const all = Object.entries(GREY).flatMap(([realm, slugs]) => slugs.map((slug) => [realm, slug]));

for (const [realm, slug] of all) {
  test(`${slug} is walked in Explore from its start to its last room`, async () => {
    const stage = plannedStage(realm, slug), site = stageOf(realm, slug), hall = await stage.hall(), doc = decode(JSON.parse(read(stage.plan)));
    const lay = buildPlanned(doc, hall, { seed: site.seed, realm, stage: slug });
    assert.ok(PALETTES[stage.pal]);
    const stays = (x, z, r = 0.45) => { const o = lay.keep({ x, z }, r); return Math.hypot(o.x - x, o.z - z) < 0.02; };
    // Every jump lands in its own room, on free floor
    for (const [i, p] of lay.P.entries()) {
      const at = [p.x + (p.enter?.[0] ?? 0), p.z + (p.enter?.[1] ?? 0)];
      assert.equal(lay.room(...at), i, `${p.id}: the landing spot is in another room`);
      assert.ok(stays(...at), `${p.id}: something stands on the landing spot`);
      assert.ok(Number.isFinite(lay.ground(...at)));
    }
    // A flood over the floor from the first landing spot, a step at a time, reaches the landing spot of every other room
    const S = 0.5, name = (a, b) => a + ' ' + b, first = lay.P[0], from = [Math.round((first.x + (first.enter?.[0] ?? 0)) / S), Math.round((first.z + (first.enter?.[1] ?? 0)) / S)];
    const seen = new Set([name(...from)]), todo = [from];
    while (todo.length) {
      const [a, b] = todo.pop();
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const c = a + u, d = b + v, k = name(c, d); if (seen.has(k)) continue;
        if (!stays(c * S, d * S) || Math.abs(lay.ground(c * S, d * S) - lay.ground(a * S, b * S)) > 0.8) continue;
        seen.add(k); todo.push([c, d]);
      }
    }
    for (const p of lay.P) {
      const x = Math.round((p.x + (p.enter?.[0] ?? 0)) / S), z = Math.round((p.z + (p.enter?.[1] ?? 0)) / S);
      assert.ok([-1, 0, 1].some((u) => [-1, 0, 1].some((v) => seen.has(name(x + u, z + v)))), `${p.id} cannot be reached on foot`);
    }
    // and the plan on disk is untouched by the visit
    assert.deepEqual(doc, decode(JSON.parse(read(stage.plan))));
  });
}

test('Explore says which stages are grey', () => {
  for (const [realm, slug] of all) assert.match(labelOf(realm, stageOf(realm, slug)), realm === 'stair' || realm === 'sea' || (realm === 'lamps' && ['vigil', 'spindle', 'processional', 'warrant'].includes(slug)) ? / · In progress$/ : / · Greybox$/);
  assert.equal(labelOf('lamps', stageOf('lamps', 'tithe-door')), stageOf('lamps', 'tithe-door').title);
});

test('the public site leaves every grey level out', () => {
  for (const [realm, slug] of all) { assert.ok(plannedStage(realm, slug, true)); assert.equal(plannedStage(realm, slug, false), undefined); }
  for (const s of stagesFor('lamps')) assert.ok(!plannedStage('lamps', s.slug, false)?.grey);
  assert.ok(plannedStage('lamps', 'tithe-door', false));
  const was = Object.getOwnPropertyDescriptor(globalThis, 'location');
  try {
    Object.defineProperty(globalThis, 'location', { value: { hostname: 'jcjf-source.github.io' }, configurable: true });
    for (const [realm, slug] of all) { assert.equal(plannedStage(realm, slug), undefined); assert.equal(labelOf(realm, stageOf(realm, slug)), stageOf(realm, slug).title); }
    Object.defineProperty(globalThis, 'location', { value: { hostname: 'localhost' }, configurable: true });
    assert.ok(plannedStage('lamps', 'vigil'));
  } finally { if (was) Object.defineProperty(globalThis, 'location', was); else delete globalThis.location; }
});

test('publishing takes along the plan of every stage that visitors can open', () => {
  const step = read('.github/workflows/pages.yml').split('\n').find((l) => l.includes('find plans')).trim(), site = mkdtempSync(join(tmpdir(), 'site-'));
  try {
    execFileSync('bash', ['-c', step.replace('_site/', '"$SITE"')], { cwd: root, env: { ...process.env, SITE: site } });
    for (const s of stagesFor('lamps')) { const stage = plannedStage('lamps', s.slug, false); if (stage) assert.ok(existsSync(join(site, stage.plan)), stage.plan); }
  } finally { rmSync(site, { recursive: true }); }
});
