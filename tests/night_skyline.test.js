import test from 'node:test';
import assert from 'node:assert/strict';
import { layout } from '../js/realm_layout.js';
import { NODES } from '../js/atlas.js';
import { venue } from '../js/arena_plans.js';
import { PALETTES } from '../js/data.js';
import { practiceCrew } from '../js/practice.js';
import { walkVoyage, walkSite } from '../js/explore.js';
import { floorAt } from '../js/footprint.js';
import { flight } from '../js/lift.js';
import { skylinePlan } from '../js/night_plans.js';

const site = walkSite('lamps'), v = walkVoyage(practiceCrew('stag').account, site);
const plans = [layout(v.seed, v.first, PALETTES[v.pal].turn, v.length, venue(v), site, true)];
for (const n of Object.values(NODES)) if (n.pal === site.pal && n.realm === 'lamps') for (const seed of [17, 34])
  plans.push(layout(seed, false, PALETTES[n.pal].turn, undefined, venue(n), n));

test('no wall beside the Thousand Lamps stands between the camera and the floor', () => {
  // [from, to] along the edge, [near, far] across it, and the height.
  const size = { lampRuin: [-12.9, 10.9, .45, 4.75, 15.6], lampNiche: [-9.9, -2.5, .3, 7, 18.2] };
  for (const lay of plans) for (const q of skylinePlan(lay)) {
    const [from, to, near, far, top] = size[q.kind];
    for (let t = from; t <= to; t += .9) for (let u = near; u <= far; u += .75) {
      const o = q.at(q.edge + u, t);
      // A line from his chest to the camera rises 1.26 m for every metre south.
      // The camera itself is 12.4 m up, and a wall above it hides nothing.
      for (let k = 0; 1 + 1.26 * k < Math.min(top, 12.4); k += .5) assert.equal(floorAt(lay.P, o.x, o.z - k, .4), -1, `${q.kind} ${k}`);
    }
  }
});

test('walls frame the steps to the court on both sides, and shrines the hall before it', () => {
  for (const lay of plans) {
    const plan = skylinePlan(lay), last = lay.P.findIndex(p => p.boss) - 1;
    for (const side of [-1, 1]) {
      assert.ok(plan.some(q => q.side === side && q.kind === 'lampRuin' && q.p === lay.P[last]), `${side}`);
      assert.ok(plan.some(q => q.side === side && q.kind === 'lampNiche' && q.arm), `${side}`);
    }
  }
});

test('the walk runs straight and level to one broad flight up to the court', () => {
  for (const lay of plans) {
    const end = lay.P.findIndex(p => p.boss);
    for (const p of lay.P) if (p.kind !== 'vault') assert.equal(p.x + 0, 0);
    for (const b of lay.B) {
      const up = flight(lay, b);
      if (b.b !== end) assert.equal(up, null);
      else assert.ok(up.rise > 3 && up.rise < 4.5 && b.w > 11);
    }
  }
});
