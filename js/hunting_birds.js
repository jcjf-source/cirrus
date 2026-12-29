import { logPath } from './path_record.js';
import { recordFourPiece } from './set_effects.js';
import { along, bearing, between, flight, gap, landing, point } from './arrow_paths.js';
import { huntRank, HUNT } from './hunting_skills.js';
import { targetable } from './chain_rules.js';
import { sfx } from './audio.js';

// A cast always favours a chosen quarry. Subsequent legs favour fresh
// targets close to the previous mark, keeping the bird inside the fight.
function prey(g, from, seen, reach, fallback) {
  let choice = null, best = Infinity;
  for (const e of g.foes) {
    if (!targetable(e) || seen.has(e) || gap(g.p, e) > 15 + e.r) continue;
    const d = gap(from, e);
    if (d < best && d <= reach + e.r) { best = d; choice = e; }
  }
  return choice || fallback;
}

// Plant all three points at release. A quick Recall can queue behind the
// whole flight and waits for each point independently, as with In Flight.
export function lostFalcon(q, a, hit) {
  const { g } = q, seen = new Set();
  let from = point(g.p), delay = 0;
  let mark = a.aim.target || prey(g, a.aim.aim, seen, 4, a.aim.aim);
  let previous;
  for (let i = 0; i < 3; i++) {
    if (i) mark = prey(g, from, seen, 9, mark);
    seen.add(mark);
    const yaw = gap(from, mark) > .1 ? bearing(from, mark) : a.yaw;
    const exit = landing(g.world, mark, yaw + [.67, -.95, .7][i], 3.3);
    const inbound = gap(from, mark), outbound = gap(mark, exit), distance = inbound + outbound;
    const shot = flight(from, exit, { time: Math.max(.19, distance / 29), delay,
      bird: true, mastery: a.mastery, via: point(mark), turn: Math.max(.08, Math.min(.92, inbound / (distance || 1))),
      mult: HUNT.whirl.mult, width: .52,
      hitInfo: { ...hit, knock: .5, credit: 'lostfalcon' } });
    delay += shot.duration;
    shot.pin = q.plant(exit, 'normal', delay);
    shot.pin.previous = previous;
    previous = shot.pin;
    q.flights.push(shot);
    from = exit;
  }
  sfx('iron', 7);
}

function hawk(q, from, target, delay, mult, side, credit = 'hawks') {
  const bolt = flight(from, target, { time: .2 + gap(from, target) / 46, delay, bird: true, seek: target,
    mastery: q.mastery, bend: side * 1.55, width: .48, mult, hitInfo: { credit, proc: true, knock: 0 } });
  if (credit === 'eyrie' || credit === 'mews') bolt.outfit = q.mastery.gear;
  bolt.mark = point(target);
  q.flights.push(bolt);
  return bolt;
}

export function companion(q, a) {
  const { g } = q, rank = huntRank(g.s, 'falconer');
  if (!rank) return;
  const seen = new Set();
  let mark = a.aim.target || prey(g, g.p, seen, 14);
  if (!mark) return;
  logPath(g, 'falconer', 'setup');
  if (a.n !== 2) recordFourPiece(g, 'mews');
  const first = along(g.p, a.yaw + Math.PI / 2, 1.2);
  const familiar = {};
  let last = first, delay = .04;
  for (let i = 0; i < (rank > 1 ? 3 : 1) && mark; i++) {
    seen.add(mark);
    const bolt = hawk(q, last, mark, delay, i ? .65 : .85, i % 2 ? 1 : -1);
    bolt.familiar = familiar;
    delay += bolt.duration;
    last = mark;
    mark = prey(g, last, seen, 7);
  }
  sfx('iron', 7);
}

export function castOfHawks(q, home) {
  if (huntRank(q.g.s, 'falconer') >= 3) callFlock(q, home, 3, .6, 'hawks');
}

export function callFlock(q, home, count, power, credit) {
  const { g } = q;
  const seen = new Set();
  let first = null;
  for (let i = 0; i < count; i++) {
    const mark = prey(g, home, seen, 15, first);
    if (!mark) break;
    first ??= mark;
    seen.add(mark);
    hawk(q, home, mark, .08 + i * .07, power, i - (count - 1) / 2, credit);
    if (credit === 'eyrie') recordFourPiece(g, 'eyrie');
  }
  if (first && credit === 'migration') logPath(g, 'falconer', 'final');
  if (first) sfx('iron', 7);
}

export function splitShot(q, a) {
  if (!a.gleam || huntRank(q.g.s, 'marksman') < 3) return;
  for (const sign of [-1, 1]) {
    const from = along(q.g.p, a.yaw + sign * Math.PI / 2, 1.25);
    const to = along(a.aim.aim, bearing(from, a.aim.aim), 2.5);
    q.flights.push(flight(from, to, { speed: 47, delay: .075, echo: true, width: .37, mult: .65,
      hitInfo: { credit: 'splitshot', proc: true, knock: 0 } }));
  }
}

// Only spectral hawks seek. Fixed pins have to stay where the return line
// says they will be. Keep steering local so a teleport cannot cross a room.
export function steerBird(f, old, start, contact) {
  if (f.via) {
    // Two quadratic arcs meet *at* the chosen mark with a common tangent.
    // Resolve the join even on a frame long enough to skip the turn.
    const k = f.turn, tangent = bearing(f.from, f.to);
    const first = f.t <= k, a = first ? f.from : f.via, b = first ? f.via : f.to;
    const control = along(f.via, tangent, gap(a,b) * (first ? -.43 : .43));
    const t = first ? f.t / k : (f.t - k) / (1 - k);
    const left = between(a,control,t), right = between(control,b,t);
    if (start < k*f.duration && !first) {
      f.pos = f.via;
      contact(f,old);
      old = f.via;
    }
    f.pos = between(left,right,t);
    f.heading = bearing(left,right);
    return contact(f,old);
  }
  if (f.seek && targetable(f.seek) && gap(f.mark, f.seek) < 4) {
    f.to = point(f.seek);
    f.pos = between(f.from, f.to, f.t);
  }
  if (f.bend) f.pos = along(f.pos, bearing(f.from, f.to) + Math.PI / 2, f.bend * Math.sin(Math.PI * f.t));
  f.heading = bearing(old,f.pos);
  contact(f,old);
}
