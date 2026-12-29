// Each cast owns its targets, its fragment token and at most one active
// seal or post. All delayed hits use the bell clock so a reset cancels them.
import { along, between, crosses, gap, point } from './arrow_paths.js';
import { anchored, haul, targetable } from './chain_rules.js';
import { BELL_PREVIEWS } from './bell_paths.js';
import { SOUL_LIMIT } from './penitent_skills.js';

export const ritesScale = st => Math.sqrt(1 + st.area) * (st.bellRope ? .75 : 1);

// Endpoints are included. Planting the two rites on top of one another
// produces a single close hit, not two overlapping damage circles.
export function drawRope(q, stop) {
  const { g, rope } = q;
  q.rope = null;
  if (!rope || rope.until <= g.time) return;
  const mid = between(rope, stop, .5), half = gap(rope, stop) * .5;
  q.view.drawRope?.(rope, stop);
  g.near(mid.x, mid.z, half + rope.r, e => {
    if (targetable(e) && crosses(rope, stop, e, rope.r + e.r)) {
      g.hit(e, 1.7 * rope.count, { src: 'fissure', credit: 'bellRope', proc: 1, knock: 1 });
    }
  });
}

// Visit fresh targets first. With no one else in earshot the next spirit
// follows the last surviving foe, even if it has shifted inside the circle.
export function passingBell(q, a, origin, target, count, hit) {
  const { g } = q, visited = new Set([target]);
  const r = a.radius = 2.25 * ritesScale(g.st);
  const power = BELL_PREVIEWS.passing.mult;
  const toll = g.st.secondKnell ? 1.25 : 1;
  a.impact = origin;
  let from = origin, last = target;
  q.area(origin, r, power, hit);
  q.verse(origin, r, power, hit);
  for (let i = 1; i < count; i++) q.after(.24 * i, () => {
    let next, distance = Infinity;
    for (const e of g.foes) {
      if (!targetable(e) || visited.has(e)) continue;
      const d = gap(from, e);
      if (d <= 7 && d < distance) { next = e; distance = d; }
    }
    last = next || last;
    const at = targetable(last) && gap(from, last) <= 7 ? point(last) : from;
    visited.add(last);
    q.view.pass?.(from, at);
    q.area(at, r, power * (i === 1 ? toll : 1), hit);
    from = at;
  });
  if (count === SOUL_LIMIT) q.after(.72, () => {
    q.view.pass?.(from, origin);
    q.area(origin, r * 1.45, 3.9, hit);
  });
}

export function bury(q, a, at, count, hit) {
  const { g } = q, r = a.radius = 3.6 * ritesScale(g.st);
  const power = BELL_PREVIEWS.ossuary.mult * count;
  a.impact = at;
  const seal = q.crypt = { ...at, r, count, hit, toll: g.st.secondKnell ? 1.25 : 1, until: g.time + 2.4 };
  q.area(at, r, power, hit);
  q.verse(at, r, power, hit);
  q.after(2.4, () => openSeal(q, seal, false));
}

export function openSeal(q, seal, broken) {
  if (q.crypt !== seal) return;
  q.crypt = null;
  const strong = broken && q.g.time < seal.until;
  q.view.burst?.(seal, strong);
  q.area(seal, seal.r, (strong ? 2.7 : 1.4) * seal.count * seal.toll, seal.hit);
}

// A watch checks five times. A quiet second spends no strike. Replacing
// the post cannot cancel a swing that its shade has already begun.
export function postWatch(q, at, r, call) {
  const { g } = q;
  const post = q.watch = { ...at, r, left: 3, until: g.time + 5 };
  const check = () => {
    if (post !== q.watch || !g.foes.some(e => targetable(e) && gap(at, e) < r + e.r)) return;
    call(at, post.left < 3);
    if (!--post.left) q.watch = null;
  };
  check();
  for (let i = 1; i < 5; i++) q.after(i, check);
  q.after(5, () => { if (q.watch === post) q.watch = null; });
}

export function hospice(q, r, hit, healScale) {
  const { g } = q;
  const house = q.house = { ...point(g.p), r, until: g.time + 3 };
  const pulse = () => {
    if (house !== q.house) return;
    if (gap(g.p, house) <= r) g.heal(g.st.life * .065 * healScale);
    q.area(house, r, BELL_PREVIEWS.hospice.mult, { ...hit, knock: 2 });
  };
  pulse();
  for (let i = 1; i <= 3; i++) q.after(i, pulse);
  q.after(3, () => { if (house === q.house) q.house = null; });
}

// Preserve the same immovable enemies and supported-floor checks as the
// Huntsman's chains. No target is teleported through a gap or boss wall.
export function summon(q, at, target) {
  const { g } = q, caught = [];
  g.near(at.x, at.z, 5.5 * Math.sqrt(1 + g.st.area), e => {
    if (e !== target && targetable(e) && !anchored(e)) caught.push(e);
  });
  for (const e of caught.sort((a, b) => gap(at, a) - gap(at, b)).slice(0, 8)) {
    q.view.draw?.(e, at);
    e.vx = e.vz = 0;
    if (e.horde) e.sx = e.sz = 0;
    e.stun = Math.max(e.stun || 0, .48);
    if (!e.horde || e.st === 'wind') g.cancel?.(e);
    const step = () => {
      if (!targetable(e) || anchored(e)) return;
      const d = gap(at, e) - e.r - target.r;
      if (d > 0) haul(g.world, e, at, Math.min(.85, d), e.r);
    };
    for (let i = 1; i <= 6; i++) q.after(.045 * i, step);
  }
}

export function redWave(q) {
  const { g, waves } = q, yaw = g.hero.face;
  const from = point(g.p), to = along(from, yaw, 11), mid = along(from, yaw, 5.5);
  const w = 1.05 * Math.sqrt(1 + g.st.area);
  if (!--waves.left) q.waves = null;
  q.view.wave?.(from, yaw, w);
  g.near(mid.x, mid.z, 5.5 + w, e => {
    if (targetable(e) && crosses(from, to, e, w + e.r)) g.hit(e, BELL_PREVIEWS.redmass.mult,
      { src: 'roar', credit: 'redmass', proc: 1, knock: 2, debt: waves.debt });
  });
}
