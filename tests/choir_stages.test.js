import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS } from '../js/atlas.js';
import { practiceCrew } from '../js/practice.js';
import { newAccount } from '../js/saves.js';
import { walkStop, walkUrl, walkSite, walkVoyage } from '../js/explore.js';
import { fetchHall, hallLayout, hallVoyage, stageOf, stagesFor } from '../js/painted_stages.js';
import { floorAt, onCrossing, onFloor, lip } from '../js/footprint.js';
import { banks, treads } from '../js/choir/edges.js';
import { HH, W } from '../js/hall_plan.js';
import { PerspectiveCamera, Vector3 } from '../js/three.js';
import { lookout } from '../js/lookout.js';

const stages = stagesFor('stair'),
  close = (a, b) => assert.ok(Math.abs(a - b) < 0.0001, a + ' ≠ ' + b);
async function visit(s) {
  const { account } = practiceCrew('choir');
  const v = hallVoyage(account, 'stair', s.slug);
  await fetchHall(v);
  return hallLayout(v);
}

test('the two Explore stage lists are scoped to the selected realm and use real chart gates', async () => {
  const { account } = practiceCrew('choir');
  const before = JSON.stringify(account);
  assert.deepEqual(
    stages.map(s => s.node),
    REGIONS.stair.map(n => n.id)
  );
  assert.equal(stagesFor('lamps').length, 11);
  for (const [realm, pal, foreign] of [
    ['stair', 'choir', 'lamps'],
    ['lamps', 'hall', 'stair'],
  ]) {
    const list = stagesFor(realm);
    assert.equal(new Set(list.map(s => s.slug)).size, list.length);
    assert.equal(new Set(list.map(s => s.seed)).size, list.length);
    for (const s of list) {
      assert.equal(stageOf(realm, s.slug), s);
      const v = hallVoyage(account, realm, s.slug);
      assert.equal(v.node, s.node);
      assert.equal(v.pal, pal);
      assert.equal(v.realm, realm);
      assert.equal(v.walk, true);
      assert.equal(v.first, false);
      assert.deepEqual(v.omens, []);
      assert.equal(hallVoyage(newAccount(), realm, s.slug), null);
      assert.equal(hallVoyage(account, foreign, s.slug), null);
      const url = new URLSearchParams(walkUrl(realm, v.boss, null, false, true, 'huntsman', s.slug));
      assert.equal(url.get('class'), 'huntsman');
      assert.equal(url.has('court'), false);
      assert.equal(stageOf(url.get('explore'), url.get('stage')), s);
    }
    const full = walkVoyage(account, walkSite(realm));
    assert.equal(full.hall, null);
    assert.notEqual(full.pal, pal);
  }
  for (const bad of [null, 'constructor', '__proto__', '../halls/waxworks', '', 'rehearsal.js']) {
    assert.deepEqual(stagesFor(bad), []);
    assert.equal(hallVoyage(account, 'stair', bad), null);
    await assert.rejects(fetchHall({ realm: 'stair', hall: bad }), /Unknown stage/);
  }
  assert.equal(JSON.stringify(account), before);
});

test('all twelve exterior lenses frame their stage and stay within their open arc on desktop and phone', async () => {
  const lay = await visit(stages[0]);
  for (const { slug, start, view } of lay.stages.values()) {
    const url = new URLSearchParams(walkUrl('stair', null, start + 1, false, 'overlook', 'penitent', slug));
    assert.equal(url.get('stage'), slug);
    assert.equal(url.get('look'), 'overlook');
    assert.equal(url.get('class'), 'penitent');
    assert.equal(walkStop(url.get('at'), lay.P), start);
    for (const aspect of [390 / 844, 1, 16 / 9, 2.39]) {
      const cam = new PerspectiveCamera(54, aspect, 0.1, 450);
      cam.setViewOffset(aspect, 1, 0, 0.12, aspect, 1);
      const lens = view.overlook(),
        p = lay.P[start];
      lens.frame(cam);
      assert.equal(cam.view.enabled, false);
      const near = cam.position.clone();
      const fov = cam.fov;
      const focus = new Vector3(p.x, p.y, p.z);
      cam.updateMatrixWorld();
      const screen = focus.clone().project(cam);
      assert.ok(Math.max(Math.abs(screen.x), Math.abs(screen.y)) < 0.98 && screen.z < 1, slug + ' at ' + aspect);
      lens.toggleZoom();
      lens.frame(cam);
      assert.ok(lens.closer && cam.fov < fov && cam.position.equals(near));
      lens.toggleZoom();
      lens.frame(cam);
      close(cam.fov, fov);
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          lens.turn(x * 40, y * 40);
          lens.zoom(x === -1 ? 0.0001 : 1000);
          lens.frame(cam);
          const end = cam.position.clone();
          assert.ok(cam.fov > 10 && cam.fov < 100);
          assert.ok(end.y > -24 && end.distanceTo(focus) > 31 && end.distanceTo(near) > 1);
          lens.turn(x, y);
          lens.frame(cam);
          assert.ok(cam.position.equals(end));
        }
      view.overlook().frame(cam);
      assert.ok(cam.position.equals(near));
      close(cam.fov, fov);
    }
  }
});
test('the overlook returns to the same lens before applying movement, jumps and realm changes', async () => {
  const lay = await visit(stages.find(s => s.slug === 'bell-walk'));
  const cam = new PerspectiveCamera(55, 16 / 9, 0.1, 450);
  const hole = { value: new Vector3() },
    p = lay.P[lay.start];
  const g = {
    cam,
    mode: 'play',
    practice: { wide: false },
    in: { mx: 0, my: 0 },
    p: { x: p.x + p.enter[0], z: p.z + p.enter[1] },
    rise: p.y,
    world: { lay, platformAt: () => lay.start },
    r: { domElement: { addEventListener() {}, classList: { remove() {}, toggle() {} } } },
  };
  const lens = lookout(
    g,
    { i: {} },
    { setAttribute() {}, removeAttribute() {} },
    () => {},
    () => {},
    hole
  );
  lens.start();
  lens.frame(cam);
  const pos = cam.position.clone(),
    orientation = cam.quaternion.clone(),
    yaw = lens.yaw;
  assert.ok(yaw !== 0 && lens.painted);
  lens.overlook();
  lens.frame(cam);
  assert.ok(lens.overlooking && !lens.painted && !cam.position.equals(pos));
  assert.equal(hole.value.y, 0);
  g.in.mx = 1;
  lens.align();
  lens.frame(cam);
  assert.ok(lens.painted && !lens.overlooking && cam.position.equals(pos));
  close(cam.quaternion.angleTo(orientation), 0);
  close(g.in.mx, Math.cos(yaw));
  close(g.in.my, -Math.sin(yaw));
  lens.overlook();
  lens.jump(lay.start);
  assert.equal(lens.overlooking, false);
  lens.reset();
  assert.equal(lens.yaw, 0);
  close(g.in.mx, 1);
  close(g.in.my, 0);
  lens.overlook();
  lens.frame(cam);
  assert.equal(lens.active, true);
  lens.overlook();
  assert.equal(lens.active, false);
  g.world.lay = {};
  lens.overlook();
  assert.equal(lens.active, false);
});

for (const s of stages)
  test(s.title + ' has one continuous, camera-ready route with clear doorways', async () => {
    const lay = await visit(s);
    const { P, B, ground, view, start } = lay;
    assert.equal(P[start].stage, s.slug);
    assert.equal(new Set(P.map(p => p.stop)).size, P.length);
    assert.equal(P.filter(p => p.boss).length, 5);
    assert.equal(start, view.room);
    assert.ok(view.shot && view.pitch > 0 && view.radius > 5);
    const { floors, rims } = banks(lay);
    const seen = new Set([start]);
    for (const i of seen)
      for (const b of B) {
        if (b.a === i) seen.add(b.b);
        if (b.b === i) seen.add(b.a);
      }
    assert.equal(seen.size, P.length);
    for (const [i, p] of P.entries()) {
      assert.ok(p.stop?.trim());
      assert.ok(floors[i].length >= 4 && rims[i].length > 0);
      const [x, z] = p.enter ?? [0, p.boss ? 3.5 : 1.2];
      assert.equal(floorAt(P, p.x + x, p.z + z, 0.6), i);
      close(ground(p.x + x, p.z + z), p.y);
      assert.equal(walkStop(String(i + 1), P), i);
      if (i === start) {
        const [u, v, depth] = view.shot.see(p.x + x, p.y, p.z + z);
        close(u, W / 2);
        assert.ok(depth > 6 && v >= 0.54 * HH && v < HH * 0.94, 'keep feet in frame at ' + u + ', ' + v);
      }
    }
    for (const b of B) {
      const { steps, at } = treads(b);
      assert.ok(b.w >= 1.7);
      assert.ok(steps.length && b.s0 < b.s1 && b.s0 > 0 && b.s1 < b.L);
      close(steps[0].t - steps[0].run / 2, b.s0);
      close(steps.at(-1).t + steps.at(-1).run / 2, b.s1);
      // The full width, including both rails, should meet the doorway just
      // as the movement plane changes height. This catches skewed flights.
      for (const [i, t] of [
        [b.a, b.s0],
        [b.b, b.s1],
      ])
        for (const u of [-1, 0, 1].map(side => side * (b.width?.(t) ?? b.w))) {
          const [x, z] = at(u, t);
          assert.ok(onFloor(P[i], x, z, -lip), P[i].stop + ' has a gap on its threshold');
          close(ground(x, z), P[i].y);
        }
      const rise = Math.abs(P[b.b].y - P[b.a].y);
      if (rise === 2 || rise === 4) {
        assert.equal(steps.filter(s => s.rise).length, rise * 6);
        close(b.run, rise === 4 ? 8.33 : 4.17);
      }
      let t = b.s0;
      for (const step of steps) {
        assert.ok(step.run > 0 && Math.abs(step.rise) <= 0.201);
        close(t, step.t - step.run / 2);
        t = step.t + step.run / 2;
        const wide = b.width?.(step.t) ?? b.w;
        for (const u of [0, wide - 0.51, 0.51 - wide]) {
          const [x, z] = at(u, step.t);
          assert.ok(onCrossing(lay, x, z, 0.5));
          close(ground(x, z), step.y);
        }
      }
    }
  });

test('the rounded ends of every movement lane stay above paving at both doors', async () => {
  const lay = await visit(stages[0]);
  for (const b of lay.B) {
    for (const [i, anchor, sign, t] of [
      [b.a, b.A, -1, 0],
      [b.b, b.C, 1, b.L],
    ]) {
      const [dx, dz] = b.d;
      const r = b.width?.(t) ?? b.w;
      // Each landing is convex. Check the outer semicircle, including
      // both tips, and the landing supports the whole overlap up to the door.
      for (let j = -32; j <= 32; j++) {
        const a = (Math.PI * j) / 64,
          u = sign * Math.cos(a) * r,
          v = Math.sin(a) * r;
        const x = anchor[0] + dx * u - dz * v,
          z = anchor[1] + dz * u + dx * v;
        assert.ok(onFloor(lay.P[i], x, z, -lip), lay.P[i].stop + ' has an unsupported crossing end');
      }
    }
  }
});
