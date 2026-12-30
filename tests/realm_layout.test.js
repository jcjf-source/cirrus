import test from 'node:test';
import assert from 'node:assert/strict';
import { layout } from '../js/realm_layout.js';
import { approachLength, NODES } from '../js/atlas.js';
import { venue } from '../js/arena_plans.js';
import { PALETTES } from '../js/data.js';
import { practiceCrew } from '../js/practice.js';
import { walksInOrder, walkVoyage, walkSite } from '../js/explore.js';
import { clampToLand, clearOfExits, floorAt, onFloor, onCrossing, perimeter, lip, rim, reachAt } from '../js/footprint.js';
import { verandas } from '../js/verandas.js';
import { bendAt, bendOffset, exitDirection } from '../js/promenade.js';
import { preferredArm, nextEncounter, nextRoom, checkpoint } from '../js/route.js';
import { rng } from '../js/random.js';

const { abs, hypot, sin, cos } = Math;
const { account } = practiceCrew('stag');
function walk(id) {
  const node = walkSite(id);
  const v = walkVoyage(account, node);
  return layout(v.seed, v.first, PALETTES[v.pal].turn, v.length, venue(v), node, true);
}
const near = (a, b) => assert.ok(abs(a - b) < 1e-5, a + ' vs ' + b);
function checkPlan(lay) {
  const { P, B, realm } = lay, end = P.findIndex(p => p.boss);
  assert.equal(P[0].kind, 'dock');
  assert.ok(end > 0 && P[end].r === 16.5 && !P[end].hull);
  const visited = new Set([0]);
  for (const i of visited) for (const b of B) {
    if (b.a === i || b.b === i) visited.add(b.a === i ? b.b : b.a);
  }
  assert.equal(visited.size, P.length, realm);
  P.forEach((p, i) => {
    assert.equal(floorAt(P, p.x, p.z), i);
    if (p.boss) return;
    assert.ok(p.hull.length >= 3 && Number.isFinite(p.bound));
    const ways = B.filter(b => b.a === i || b.b === i).map(b => ({ ...exitDirection(P, b, i), h: b.w + .32 }));
    if (!i) ways.push({ x: 1, z: 0, h: 3.45 });
    const doors = p.hull.filter(s => s.door !== undefined);
    assert.equal(doors.length, ways.length, realm);
    for (const { nx, nz, lo, hi, d, door } of doors) {
      const { x, z, h } = ways[door];
      near(nx, x); near(nz, z); near(d, rim(p));
      assert.ok(lo <= -h + .0001 && hi >= h - .0001, realm + ' door ' + door);
      assert.ok(onFloor(p, p.x + nx * (d - lip), p.z + nz * (d - lip)));
    }
    const { E } = perimeter(p, ways);
    assert.equal(E.filter(e => e.way).length, ways.length);
    for (const { A, B: next, a0, a1 } of E) {
      assert.ok(a1 > a0 && a1 - a0 < Math.PI);
      assert.ok(hypot(next.x - A.x, next.z - A.z) > 0);
      near(reachAt(p, sin(a0), cos(a0)), hypot(A.x, A.z));
    }
  });
  for (const b of B) {
    const p = P[b.a], q = P[b.b], d = hypot(p.x - q.x, p.z - q.z);
    assert.ok(b.w > 1.5, realm);
    if (b.joined) near(d, rim(p) + rim(q));
    else assert.ok(d > rim(p) + rim(q), realm);
    if (b.bend) continue;
    const { x, z } = exitDirection(P, b, b.a);
    // A half-metre body can walk through both thresholds on either side.
    for (const t of [p.r, rim(p), d / 2, d - rim(q), d - q.r]) for (const u of [.51 - b.w, 0, b.w - .51]) {
      const a = { x: p.x + x * t + u * z, z: p.z + z * t - u * x };
      assert.ok(onCrossing(lay, a.x, a.z, .5));
      assert.deepEqual(clampToLand(lay, { ...a }, .5), a);
    }
  }
}

test('each walk has a connected floor, a full-width doorway for each route and a round court', () => {
  const plans = walksInOrder.map(r => walk(r.id));
  for (const plan of plans) checkPlan(plan);
  assert.equal(new Set(plans.map(lay => JSON.stringify(lay.P.map(p => [p.x, p.z])))).size, 12);
  const { lamps, stair, hours, foundry, unsetting } = Object.fromEntries(plans.map(lay => [lay.realm, lay]));
  assert.ok(lamps.B.filter(b => b.joined).length >= 3);
  assert.ok(stair.B.every(b => !b.joined && !b.flat));
  assert.ok(hours.B.some(b => b.a === 1 && b.b === 4));
  assert.ok(foundry.B.length >= 14);
  assert.equal(unsetting.B.filter(b => unsetting.P[b.b].boss).length, 2);
});

test('every mission, replay and tutorial uses repeatable terrain with the same spawn radius and exits', () => {
  checkPlan(layout(1, true));
  for (const n of Object.values(NODES)) {
    const generate = (seed, count) => layout(seed, false, PALETTES[n.pal].turn, count, venue(n), n);
    for (const seed of [3, 11, 32107]) {
      const length = approachLength({ records: {} }, n), lay = generate(seed, length);
      assert.deepEqual(lay, generate(seed, length));
      checkPlan(lay);
      const index = lay.P.findIndex(p => p.boss);
      assert.equal(index, n.id === 'hours.east' ? 8 : length + 1, n.id); // Clock Street has a route of its own
      const entry = checkpoint(lay, lay.P[index - 1], index, true);
      assert.ok(onFloor(lay.P[index], entry.x, entry.z, .5));
      near(hypot(entry.x - lay.P[index].x, entry.z - lay.P[index].z), 15);
    }
    if (n.boss) {
      const replay = generate(81, 0);
      assert.equal(replay.P.length, 2);
      checkPlan(replay);
    }
  }
});

test('furniture stays clear of the centre, doors, quay and optional side paths in generated rooms', () => {
  for (const id of ['sea', 'ivory', 'garden']) {
    const site = walkSite(id);
    for (const seed of [13, 86910, 90471, 9991]) {
      const { P } = layout(seed, false, PALETTES[site.pal].turn, 6, venue(site), site);
      for (const p of P.filter(q => !q.boss)) {
        assert.equal(clearOfExits(p, .3, -.3, 1), false);
        const doors = p.hull.filter(q => q.door !== undefined);
        for (const { nx, nz } of doors) {
          // Even a prop just grazing the path must leave the hero's radius.
          for (const t of [-1.49, 0, 1.49])
            assert.equal(clearOfExits(p, nx * 6 + nz * t, nz * 6 - nx * t, 1.5), false, id);
          if (doors.length === 1) assert.ok(clearOfExits(p, -nx * 3, -nz * 3, 1.5));
        }
      }
    }
  }
});

test('projecting balconies and chapels leave exits, neighbours and airship moorings open', () => {
  const chapel = { dock: 3.2, meadow: 4.5, grove: 4.3, ruins: 5.4 };
  let gardens = 0, chapels = 0, towers = 0;
  for (const id of ['shelf', 'orchards', 'lamps', 'stair']) {
    const lay = walk(id), { P, B } = lay;
    const zone = ['lamps', 'stair'].includes(id) ? { chapel } : null;
    for (const [i, p] of P.entries()) {
      if (p.boss) continue;
      const doors = B.filter(b => b.a === i || b.b === i).map(b => ({ h: b.w + .32 }));
      if (!i) doors.push({ h: 3.45 });
      p.out = perimeter(p, doors);
      const before = lay.verandas?.length || 0;
      verandas(lay, p, zone);
      gardens += p.bays.length;
      chapels += Number(!!p.chapel);
      towers += p.bast.length;
      for (const door of doors) assert.equal(p.out.E.filter(e => e.way === door).length, 1);
      assert.equal(lay.verandas.length - before, p.bays.length + p.bast.length + Number(!!p.chapel));
      for (const { x, z, r } of lay.verandas.slice(before)) {
        assert.ok(!onCrossing(lay, x, z, -r));
        for (const q of P) {
          if (p !== q) assert.ok(!onFloor(q, x, z, -r), id);
          if (q.kind === 'dock' || q.boss)
            assert.ok(abs(x - q.x - q.r - 5.2) >= r + 3.3 || abs(z - q.z - 1) >= r + 9.8);
        }
      }
    }
    for (const [i, a] of lay.verandas.entries()) for (const b of lay.verandas.slice(i + 1))
      assert.ok(hypot(a.x - b.x, a.z - b.z) > a.r + b.r, id);
  }
  assert.ok(gardens && chapels && towers);
});

test('both bends of a garden promenade agree with their paving, map and tangent doors', () => {
  const lay = walk('garden');
  const turns = lay.B.filter(b => b.bend);
  assert.equal(turns.length, 6);
  assert.deepEqual(new Set(turns.map(b => b.bend.s)), new Set([1, -1]));
  for (const b of turns) {
    const bend = b.bend;
    for (const i of [b.a, b.b]) {
      const p = lay.P[i], end = bendAt(bend, i === b.a ? 0 : 1), u = exitDirection(lay.P, b, i);
      near(end.x - p.x, bend.run * u.x);
      near(end.z - p.z, bend.run * u.z);
    }
    for (let j = 0; j <= 32; j++) for (const side of [-1, 0, 1]) {
      const d = side * (b.w - .51), p = bendAt(bend, j / 32, d);
      const { dx, dz } = bendOffset(bend, p.x, p.z);
      near(hypot(dx, dz), abs(d));
      assert.ok(onCrossing(lay, p.x, p.z, .5));
      assert.deepEqual(clampToLand(lay, { ...p }, .5), p);
    }
  }
});

test('steps over sharp corners and beside curved walks return to solid ground without drift', () => {
  const random = rng(279);
  for (const { id } of walksInOrder) {
    const lay = walk(id);
    for (const p of lay.P) for (let i = 0; i < 40; i++) {
      const a = random(Math.PI * 2), r = random(p.r, p.r * 2.6), pad = random(.2, 1.2);
      const pos = { x: p.x + sin(a) * r, z: p.z + cos(a) * r };
      clampToLand(lay, pos, pad);
      assert.ok(floorAt(lay.P, pos.x, pos.z, pad - 1e-5) >= 0 || onCrossing(lay, pos.x, pos.z, pad), id);
      const next = clampToLand(lay, { ...pos }, pad);
      near(pos.x, next.x); near(pos.z, next.z);
    }
  }
});

test('a chosen orchard lane leads to the orchard and the other fight remains optional', () => {
  const lay = walk('orchards'), { P, fork } = lay;
  const seen = [], cleared = [], occupied = () => true;
  const { start, arms, end } = fork;
  cleared[start] = true;
  for (const i of arms) {
    const p = P[i], other = arms.find(k => k !== i);
    assert.equal(preferredArm(lay, p), i);
    assert.equal(nextEncounter(lay, p, start, seen, cleared, occupied), i);
    assert.equal(nextRoom(lay, p, start, end), i);
    assert.equal(nextRoom(lay, p, i, end), end);
    const retry = checkpoint(lay, p, end, false);
    assert.equal(preferredArm(lay, retry), i);
    cleared[i] = true;
    assert.equal(nextEncounter(lay, p, i, seen, cleared, occupied), end);
    assert.equal(nextEncounter(lay, P[other], other, seen, cleared, occupied), other);
    cleared[i] = false;
  }
  seen[end] = true;
  assert.equal(nextEncounter(lay, P[end], end, seen, cleared, occupied), end);
  assert.equal(nextEncounter(lay, P[end], end, seen, cleared, () => false), P.findIndex(p => p.boss));
});
