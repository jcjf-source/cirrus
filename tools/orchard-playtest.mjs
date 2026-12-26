// Reuse the Practice harness so these exercise the same targets, attacks,
// interrupted turns and final payouts as a normal run.
export async function checkOrchards({ g, arena, place, wait, check, step, ticks, atCue }) {
  const w = await arena('widow');
  const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < 0.04;
  const swing = (knot, face) => {
    place(g.p, knot.x - w.B.x, knot.z - w.B.z + 2.4);
    g.hero.face = face;
    g.fire({ id: 'attack', n: 0 });
  };
  atCue(w, 'hang', 0.12);
  check(w.hanging && w.immune && w.aimPoints.length === 2 && w.m.strand === w.line.silk, 'The Widow offers either gold knot as the first target');
  const hook = w.m.hook.getWorldPosition(w.m.root.position.clone());
  check(hook.distanceTo(w.line.silk.at(w.along)) < 0.16, 'The Widow hangs by her hook from the visible strand');
  g.hit(w, 1e5, { proc: 1 });
  g.harm(w, 1e5);
  check(w.hp === w.max, 'Neither a direct hit nor lingering damage bypasses the hanging Widow');
  atCue(w, 'lash', 0.3);
  check(w.m.lashAt && w.marks.some((m) => !m.dead), 'The lash aims at a marked line');
  atCue(w, 'travel', 0.3);
  const first = w.line, knot = first.ends[0].knot, warnings = w.marks.filter((m) => !m.dead);
  check(w.along < 0.5 && warnings.length, 'The Widow moves down the strand before her stroke');
  swing(knot, 0);
  check(!first.cut, 'A swing away from a knot leaves it tied');
  g.hero.face = Math.PI;
  check(g.target() === knot && g.reach(Math.PI) === knot, 'Auto aim and swing assist agree on a nearby knot');
  const ground = g.in.ground;
  g.in.ground = knot;
  g.start('attack');
  g.in.ground = ground;
  check(g.p.act.tgt === knot, 'The regular sword attack steps towards the knot');
  atCue(w, 'drop', 0.15);
  check(first.cut && knot.dead && first.ends[0].frame.state === 'falling' && warnings.every((m) => m.dead),
    'A real cut topples one arch and cancels the interrupted attack');
  atCue(w, 'grounded', 0.2);
  check(!w.hanging && !w.immune && w.vuln > 0 && !w.aimPoints, 'The fallen Widow is exposed and targetable');
  g.harm(w, w.max * 0.61);
  check(w.hp < w.max / 2, 'The exposed Widow takes damage');
  atCue(w, 'rise', 0.3);
  atCue(w, 'hang', 0.25);
  check(w.phase === 2 && w.spans.length === 2 && w.aimPoints.length === 4 &&
    w.spans.every((s) => !s.cut && s.ends.every((end) => end.frame.state === 'whole')), 'She mends the first span and weaves a second');
  const active = w.line, next = active.ends[1].knot;
  g.boom(next.x, next.z, 2, 0.1, { src: 'leap' });
  step();
  check(w.hanging && w.immune && w.line !== active && active.cut && w.aimPoints.length === 2,
    'Cutting the active strand transfers her to the surviving one');
  swing(w.aimPoints[1], Math.PI);
  atCue(w, 'grounded', 0.2);
  check(w.spans.every((s) => s.cut) && w.vuln > 0 && !w.immune, 'Cutting the last strand mid-transfer drops her');
  g.harm(w, 1e8);
  atCue(w, 'death', 0.5);
  wait(() => g.s.finished, 'Widow payout');
  check(w.spans.every((s) => !s.silk.mesh.parent && s.ends.every((end) => !end.frame.root.parent && !end.mark.parent)),
    'The Widow leaves no trellis, strand or knot behind');

  const p = await arena('pippin');
  place(g.p, 0, 6);
  atCue(p, 'hop', 0.42);
  check(p.airborne && !p.m.root.position.y, 'Pippin jumps with the rig without a second lift from the root');
  atCue(p, 'pray', 0.32);
  check(!p.airborne && p.marks.some((m) => !m.dead), 'Pippin lands before opening the prayer fan');
  place(g.p, 1, 5);
  atCue(p, 'split', 0.67);
  atCue(p, 'empty', 0.16);
  check(p.immune && p.bounces.length === 3 && p.m.seedAt.y > 0 && p.landing === p.bounces[0], 'A real seed leaves the split husk for the first of three marks');
  g.harm(p, 1e8);
  check(p.hp === p.max, 'An empty husk shrugs off damage');
  place(g.p, p.landing.x - p.B.x, p.landing.z - p.B.z);
  atCue(p, 'grounded', 0.2);
  check(!p.immune && p.vuln > 0 && !p.landing && near(p.m.seedAt, g.p) && p.m.seedAt.y > 2.5, 'Catching the seed exposes the husk and carries the seed over the player');
  g.harm(p, p.max * 0.17);
  const wounded = p.hp;
  place(g.p, 0, 0);
  atCue(p, 'regrow', 0.7);
  check(p.hp === wounded && wounded < p.max && !p.immune && !p.m.seedAt, 'A caught seed returns to its socket without healing');
  atCue(p, 'scatter', 0.65);
  atCue(p, 'slam', 0.48);
  check(p.airborne && p.d.zoom > 1.4, 'The camera pulls back for the high slam');
  atCue(p, 'empty', 0.25);
  const last = p.bounces.at(-1);
  wait(() => p.landing === last, 'last missed bounce');
  wait(() => p.buried > 0.7, 'old husk sinks');
  atCue(p, 'regrow', 0.7);
  check(near(p, last) && !p.buried && !p.m.seedAt && !p.immune && Math.abs(p.hp - wounded - p.max * 0.04) < 0.01,
    'After three misses Pippin regrows at the last mark and heals exactly once');
  p.hp = p.max * 0.4;
  atCue(p, 'split', 0.8);
  check(p.phase === 2 && p.bounces.length === 4 && p.landing === p.bounces[0], 'Phase two adds a fourth bounce');
  // On a phone the second side of the arena can be off screen. Check the
  // projected rim after the camera has had time to follow a distant mark.
  place(g.p, p.landing.x > p.B.x ? -12 : 12, 0);
  ticks(17);
  g.view();
  g.cam.updateMatrixWorld(true);
  const visible = (x, z) => {
    const v = p.m.root.position.clone().set(x, 0.1, z).project(g.cam);
    return Math.abs(v.x) < 1 && Math.abs(v.y) < 1;
  };
  const ring = Array.from({ length: 16 }, (_, i) => i * Math.PI / 8);
  check(visible(g.p.x, g.p.z) && ring.every((a) => visible(p.landing.x + 2 * Math.cos(a), p.landing.z + 2 * Math.sin(a))),
    'The mobile camera frames the whole landing mark and the player across the court');
  const before = p.hp;
  g.slay(p);
  ticks(10);
  check(!p.m.seedAt && !p.landing && !g.bolts.length, 'Defeating Pippin cancels the in-flight seed and its thorns');
  wait(() => g.s.finished, 'Pippin payout');
  check(!p.m.root.parent && p.hp <= before, 'No delayed regrowth after the death animation');
}
