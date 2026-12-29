// The replacement abilities keep their slot's costs, cooldown and unlock.
// Snapshot a paid cast, including its fragment, before player input can
// change the active form or a delayed attack can borrow another charge.
import { arenaPreview } from './arena_paths.js';
import { advance, along, bearing, crosses, flight, freshContact, gap, point } from './arrow_paths.js';
import { anchored, haul, targetable } from './chain_rules.js';
import { CHAIN_TRAVEL } from './combat_timing.js';
import { sfx } from './audio.js';
import { cutterView, plantStandard, retinueView } from './arena_view.js';
import { fireLance, wieldShade } from './arena_combat.js';
import { armCrown, ram } from './arena_crowns.js';

const GOLD = 0xffd478, PEARL = 0xfff4ce, INK = 0x170c2e, LILAC = 0xdda7ff;
const active = (g, a) => !g.p.dead && g.p.arena?.attempt === a.school?.attempt;
const scale = g => Math.sqrt(1 + g.st.area);

export function armTechnique(g, a) {
  a.mod = g.s.mods[a.id] || null;
  armCrown(g, a);
  if (a.id !== 'leap' || a.mod !== 'passage') return;
  a.trace = point(g.p);
  a.crossed = new Set();
  const to = { x: a.x1, z: a.z1 };
  const heading = bearing(a.trace, to);
  g.fx.lance(a.x0, a.z0, heading, Math.max(.01, gap(a.trace, to)), 1.9 * scale(g), INK, LILAC, { dur: .63, y: .24 });
}

function rampart(g, from, yaw, hit, power, scenery, reverse) {
  const area = scale(g), at = along(from, yaw, 3), side = yaw + Math.PI / 2;
  const left = along(at, side, -4.4 * area), right = along(at, side, 4.4 * area);
  const launch = reverse ? along(at, yaw, 3) : from;
  g.fx.lance(left.x, left.z, side, 8.8 * area, 2.5, INK, GOLD, { y: .41 });
  for (let i = -5; i <= 5; i++) {
    const q = along(at, side, i * .88 * area);
    g.fx.spike(q.x, q.z, i % 2 ? .77 : 1.14, .01 * Math.abs(i),
      { yaw, lean: reverse ? -.23 : .23, hold: .31 });
    if (!(i % 2)) scenery(g, q.x, q.z, 1.85 * area);
  }
  for (const e of [...g.foes]) {
    if (targetable(e) && crosses(left, right, e, 1.85 * area + e.r))
      g.hit(e, power, { ...hit, launch, knock: 9, lift: 6.4, guard: 3 });
  }
  g.shake(.36);
  sfx('fissure');
}

function cutter(g, a, from, to, hit, power, scenery, back, returnTo) {
  const bolt = flight(from, to, { time: .34, attempt: a.school.attempt, turn: back });
  const width = 1.05 * scale(g);
  cutterView(g, bolt);
  g.fx.lance(from.x, from.z, bearing(from, to), Math.max(.01, gap(from, to)), .44, INK, back ? GOLD : LILAC, { y: .25, dur: .46 });
  sfx('greatsword', back ? 1 : 0);
  g.tasks.push(dt => {
    if (!active(g, a)) return false;
    const old = bolt.pos;
    advance(bolt, dt);
    scenery(g, bolt.pos.x, bolt.pos.z, width);
    for (const e of [...g.foes]) if (freshContact(bolt, old, e, width))
      g.hit(e, power, { ...hit, launch: from, knock: 1.7 });
    if (bolt.t < 1) return true;
    bolt.done = true;
    if (!back) {
      // Re-aim at the turn, so a roll changes the angle while keeping a
      // straight, legible lane on the return. An eclipsed Verse starts
      // at the far end, so its way home retraces the lane outwards.
      g.fx.ring(to.x, to.z, 1.5, GOLD, .25);
      cutter(g, a, to, returnTo || point(g.p), hit, power, scenery, true);
    }
    return false;
  });
}

// Returns false to let the original skill resolve. A technique has the
// same single socket token across all its targets and both passes.
export function arenaLine(g, a, f, scenery) {
  const from = point(g.p), aim = !g.in.touch && g.in.ground || g.p.tgt;
  const distance = aim ? Math.min(10, gap(from, aim)) : 6;
  const wall = a.mod === 'rampart';
  wieldShade(g, a, along(from, f, wall ? 3 : distance));
  fireLance(g, a, f);
  ram(g, a, from);
  if (!wall && a.mod !== 'palecutter') return false;
  const end = along(from, f, 9);
  const cast = (echo = 0, reverse = false) => {
    const hit = { src: 'fissure', debt: a.debt, credit: echo ? 'verse' : a.mod,
      arena: echo ? undefined : a, gem: echo ? undefined : a.gem, proc: !!echo };
    const power = arenaPreview(a.mod).mult * (echo || 1);
    if (wall) rampart(g, from, f, hit, power, scenery, reverse);
    else cutter(g, a, reverse ? end : from, reverse ? from : end, hit, power, scenery, false, reverse && end);
  };
  cast();
  if (a.gem?.id === 'verse' && !a.gem.fired) {
    a.gem.fired = true;
    g.after(.42, () => {
      if (active(g, a)) cast(a.gem.eclipse ? .85 : .65, a.gem.eclipse);
    });
  }
  return true;
}

export function wheelCentre(g) {
  const i = g.in, steering = i.touch && Math.hypot(i.mx, i.my) > .2;
  return along(g.p, steering ? Math.atan2(i.mx, i.my) : g.aim(undefined, false), 3);
}

export function passage(g, a) {
  const width = 1.15 * scale(g), to = point(g.p);
  for (const e of [...g.foes]) {
    if (!targetable(e) || a.crossed.has(e) || !crosses(a.trace, to, e, e.r + width)) continue;
    a.crossed.add(e);
    g.hit(e, 1.45, { src: 'leap', credit: 'passage', arena: a, gem: a.gem, debt: a.debt, knock: 0 });
  }
  a.trace = to;
}

// Both the Severance prompt and the paid hook use the very same selection.
// Do not let hovering change p.tgt. Ties favour the closest enemy in reach.
export function hookTargets(g, f, md, single = g.st.lastHook) {
  const { p, in: input } = g, round = md === 'round', tree = md === 'irontree';
  const pointer = !input.touch && input.ground;
  const aim = pointer || (tree && g.target(7));
  const centre = tree ? g.world.clampPos(along(p, f, aim ? Math.min(7, gap(aim, p)) : 5), .15, false) : p;
  const R = (tree ? 4.2 : round ? 7 : 9.5) * (1 + g.st.area * .5);
  let got = [];
  g.near(centre.x, centre.z, R, e => {
    if (!targetable(e)) return;
    if (tree || round || Math.cos(f - bearing(p, e)) > Math.cos(.62) || gap(p, e) < 1.6) got.push(e);
  });
  if (single && got.length > 1) {
    const score = e => pointer ? gap(e, pointer) - e.r : gap(e, centre) - e.r + 3 * (1 - Math.cos(bearing(p, e) - f));
    got = [got.reduce((a, b) => score(a) <= score(b) ? a : b)];
  } else if (got.length > 14) got = got.sort((a, b) => !!a.horde - !!b.horde || gap(centre, a) - gap(centre, b)).slice(0, 14);
  return { round, R, got, centre };
}

export function ironTree(g, a, { centre, got, R }) {
  const { fx, p } = g, { x, z } = centre;
  const power = arenaPreview('irontree').mult * (a.single ? 3 : 1);
  const hit = { src: 'chain', credit: 'irontree', arena: a, gem: a.gem, debt: a.debt };
  fx.chainTo(p, x, z);
  fx.spike(x, z, 1.42, .03, { lean: 0, hold: .85 });
  fx.seal(x, z, R, 1, 0xffafca);
  for (const e of got) fx.chainTo(centre, e.x, e.z, e, got.length);
  const hooked = [];
  g.after(CHAIN_TRAVEL, () => {
    if (!active(g, a)) return;
    for (const e of got) {
      if (!targetable(e)) continue;
      const heavy = anchored(e);
      if (!g.hit(e, power, { ...hit, knock: 0, guard: heavy ? 2 : 1, stun: heavy ? 0 : .85 }) || e.dead) continue;
      hooked.push(e);
      g.onCaught(e, a.mod);
      if (a.single) g.bleed(e);
      if (heavy) continue;
      let time = .32;
      g.tasks.push(dt => {
        if (!active(g, a) || !targetable(e) || anchored(e)) return false;
        const distance = Math.min(gap(e, centre) - e.r, 15 * Math.min(dt, time));
        if (distance > 0) haul(g.world, e, centre, distance, e.r);
        time -= dt;
        return time > 0 && distance > 0;
      });
    }
  });
  g.after(CHAIN_TRAVEL + .8, () => {
    if (!active(g, a)) return;
    fx.crest(x, z, .28, R, 1.75, 0x541034, 0xffafca, { of: 2, dur: .45 });
    sfx('chain');
    for (const e of hooked) if (targetable(e) && gap(e, centre) <= R + e.r)
      g.hit(e, power, { ...hit, arena: undefined, proc: 1, knock: 5, launch: centre });
  });
}

export function standard(g) {
  const p = g.p;
  p.standard = { ...point(p), r: 4.5 * scale(g), until: g.time + p.roar };
  plantStandard(g, p.standard, p.roar);
}

// One invocation of onNight per ultimate, even with five impacts. The
// opening blow alone may call the Vigil set's additional sword.
export function crossroads(g, a) {
  const { x, z } = a.impact, ar = scale(g), power = arenaPreview('crossroads').mult;
  const strike = { credit: 'crossroads', school: a.school, debt: a.debt, mod: a.mod, judgement: a.judgement };
  const face = g.hero.face;
  g.skySword(x, z, 5, 3.2 * ar, power, .56, strike);
  for (let i = 0; i < 4; i++) {
    const at = along(a.impact, face + i * Math.PI / 2, 3 * ar);
    g.fx.lance(x, z, face + i * Math.PI / 2, 5.8 * ar, .72, INK, GOLD, { y: .18, dur: .92 });
    g.skySword(at.x, at.z, 3.1, 3.2 * ar, power, .92, strike);
  }
}

export function retinue(g, a) {
  const { p, fx } = g, { repeat, mult } = arenaPreview('retinue');
  const ring = { r: 3.55 * scale(g), count: repeat, spent: 0, attempt: a.school.attempt };
  a.impact = point(p);
  retinueView(g, ring, .7 * repeat);
  for (let i = 0; i < repeat; i++) g.after(.7 * (i + 1), () => {
    if (!active(g, a)) return;
    ring.spent++;
    const { x, z } = p, r = ring.r * (i === repeat - 1 ? 1.4 : 1);
    fx.arc(x, 1, z, i * 2.4, r, Math.PI * 2, i % 2 ? -1 : 1, INK, i === repeat - 1 ? GOLD : PEARL,
      { inner: .2, tilt: i % 2 ? -.12 : .12, dur: .42 });
    fx.ring(x, z, r, LILAC, .34);
    g.boom(x, z, r, mult, { src: 'night', credit: 'retinue', judgement: a.judgement, debt: a.debt, knock: 1, lift: 0 });
    if (!i) g.onNight(x, z, r, mult, a.debt, a.mod);
  });
}
