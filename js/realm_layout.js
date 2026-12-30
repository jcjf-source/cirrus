// Distances are metres. A room keeps an inscribed circle for encounters;
// its outer walls, exits and intervening ground belong to the voyage.
import { rng } from './random.js';
import { ISLES } from './data.js';
import { sceneryRealm } from './arena_plans.js';
import { footprint, rim } from './footprint.js';
import { routes, walkPlan } from './walk_routes.js';
import { exitDirection } from './promenade.js';
import { clockStreet, courtWalls } from './hours/route.js';

const { sin, cos, tan, PI, hypot, atan2, abs, min, max } = Math;
const half = PI / 2;
const bounds = (v, lo, hi) => max(lo, min(hi, v));

// Headings run clockwise from north. A zero gap means the rooms actually
// share a threshold. Crossing it costs no bridge or flight of stairs.
function passage(realm, i, last, hand, bias, R) {
  const wobble = R(-0.085, 0.085), alternate = i % 2 ? -hand : hand;
  switch (realm) {
    case 'shelf': {
      const steps = hand > 0 ? [-0.34, -1.43, -0.18, 0.35] : [-0.89, 0.17, 1.23, 0.16];
      const a = last ? -0.36 + wobble : steps[i % 4] + wobble;
      return [a, last ? 5.1 : i % 3 === 1 ? 7.9 : 6.3, last ? 4.3 : i % 3 === 2 ? 5.8 : 0];
    }
    case 'orchards': return [bias + alternate * 0.31 + wobble, last ? 4.3 : 5.2, last ? 5.7 : 3.4];
    // One straight nave, then a flight nearly as wide as the court it climbs
    // to. A replay goes up from the narrow dock instead.
    case 'lamps': return [0, last ? i ? 11.5 : 6.1 : i ? 10.1 : 7.3, last ? 9 : 0];
    // Each rise is projected along its flight. Limit the turn so that
    // the outside of the following balcony stays entirely on the level.
    case 'stair': return [alternate * (last ? 0.48 : 0.58) + 0.55 * wobble, i % 2 ? 4.2 : 5.3, last ? 10 : R(10, 14)];
    case 'sea': {
      // An unbroken spit of salt between two long timber jetties.
      const a = hand * [-0.37, -0.86, 0.15, 0.92][i % 4] + wobble;
      return last ? [0.24 + wobble, 3.7, 14] :
        [a, [3.1, 8.8, 3.5, 9.3][i % 4], i % 2 ? 0 : R(10, 14)];
    }
    case 'hours': return [0, last ? 6.9 : 6.3, last ? 11.5 : 8];
    case 'ivory': return [-0.29, last ? 5.9 : 7.6, last ? 7.8 : 0];
    case 'foundry': return [alternate * 0.46 - 0.12, i % 2 ? 3.5 : 6.4, i % 2 ? 11 : 5];
    case 'archive': return [last ? 0 : i % 2 ? -half : 0, last ? 4.7 : 8, last ? 4 : 0];
    case 'winter': return [bias - 0.19 + wobble, 4.7, R(6, 12)];
    case 'garden': return [alternate * 0.57 + wobble, 5.6, last ? 6 : 2.2];
    default: return [bias + hand * (i % 3 - 1) * 0.42, 5.1, i % 2 ? 8.2 : 4];
  }
}

// The vault is always optional. Select the spacious side of a bend and
// keep both the launch and return berths clear of its cliffs.
function annex(P, B, realm, hand) {
  const nave = realm === 'lamps', library = realm === 'archive';
  const r = 8, width = nave ? 4.9 : library ? 4.2 : realm === 'stair' ? 3.2 : 2.9;
  let best;
  for (let i = 1; i < P.length - 1; i++) {
    const p = P[i], course = B.filter(b => b.a === i || b.b === i).map(b => P[b.a === i ? b.b : b.a]);
    for (const sign of [hand, -hand]) for (const tilt of [0, 0.35, -0.35, 0.72, -0.72, 1.05, -1.05]) {
      const a = p.axis + sign * half + tilt, dx = sin(a), dz = -cos(a);
      const d = rim(p) + r + 0.35 + (nave || library ? 0 : realm === 'stair' ? 6 : 4.8);
      const x = p.x + dx * d, z = p.z + dz * d;
      const gap = min(...P.filter(q => q !== p).map(q => hypot(x - q.x, z - q.z) - r - q.r));
      const space = min(...course.map(q => 1 - ((q.x - p.x) * dx + (q.z - p.z) * dz) / hypot(q.x - p.x, q.z - p.z)));
      if (space < 0.43 || gap < 3) continue;
      if ([P[0], P.at(-1)].some(q => abs(x - q.x - q.r - 5.2) < r + 5 && abs(z - q.z - 1) < r + 11)) continue;
      // The side chapel keeps back from the walls that frame the court.
      const score = min(gap, 12) + min(space, 1.3) * 5 - abs(tilt) * (nave ? 16 : 3) - (nave ? i * 4 : 0);
      if (!best || score > best.score) best = { i, x, z, a, score };
    }
  }
  if (!best) return;
  const { i, x, z, a } = best;
  B.push({ a: i, b: P.length, w: width, joined: nave || library });
  P.push({ x, z, a, axis: a, r, kind: 'vault' });
}

// Extra space on one bank, curved orchards, long walls, or a fan over
// the clouds. Where a wall meets a street the street cuts it square.
function wallsOf(p, realm, hand, exits) {
  const r = rim(p), a = realm === 'shelf' && p.kind === 'ruins' ? 0 : -p.axis, walls = [];
  const wall = (angle, scale) => walls.push({ a: a + angle, distance: r * scale });
  const hall = (left, right, depth = 1.08) => {
    wall(-half, left); wall(half, right); wall(PI, depth); wall(0, depth);
  };
  const oval = (x, z, count, offset = 0) => {
    for (let i = 0; i < count; i++) {
      const q = i * 2 * PI / count;
      wall(q, hypot(x * sin(q), z * cos(q)) + offset * sin(q));
    }
  };
  const small = p.kind === 'dock' || p.kind === 'vault';
  switch (realm) {
    case 'shelf':
      hall(hand > 0 ? 1.46 : 1.02, hand > 0 ? 1.02 : 1.46);
      wall(hand * 0.88, 1.25); wall(hand * 2.42, 1.12);
      break;
    case 'orchards': oval(small ? 1.31 : 1.4, 1.12, 28, 0.17 * hand); break;
    case 'lamps': {
      // Every hall is as wide as the next, so the two edges run on unbroken.
      const aisle = small ? 1.12 : 15.2 / r;
      hall(aisle, aisle, 1.05);
      break;
    }
    case 'stair': {
      if (small) {
        hall(1.19, 1.19, 1);
        wall(hand * 1.04, 1.03);
        break;
      }
      // A fan projects away from the two flights at each switchback.
      // Its broad curved edge carries the choir stalls, facing the stairs.
      const [low, high] = exits;
      const outside = atan2(-low.x - high.x, -low.z - high.z);
      for (let i = 0; i < 20; i++) {
        const q = PI * i / 10;
        wall(outside - a + q, 1.07 + 0.59 * max(0, cos(q)));
      }
      p.balcony = outside;
      break;
    }
    case 'sea': {
      for (let i = 0; i < 33; i++) {
        const t = i * 2 * PI / 33;
        wall(t, 1.16 + hand * (0.17 * sin(t) + 0.096 * sin(3 * t)) + 0.04 * cos(5 * t));
      }
      break;
    }
    case 'hours':
      if (p.key) walls.push(...courtWalls(p));
      else if (p.gallery) {
        hall(1.13, 1.13, 1.16);
        for (let i = 0; i < 4; i++) wall((i + 0.5) * half, 1.34);
      } else oval(1.015, 1.015, 48);
      break;
    case 'ivory':
      hall(small ? 1.32 : 1.52, small ? 1.32 : 1.52, 1.08);
      if (!small) for (let i = 0; i < 4; i++) wall(half * (i + .5), 1.58);
      break;
    case 'foundry':
      hall(1.21, 1.21, 1.21);
      for (let i = 0; i < 4; i++) wall(half * (i + .5), 1.07);
      break;
    case 'archive': hall(1.03, 1.03, 1.11); break;
    case 'winter':
      if (p.r > 16) oval(1.01, 1.01, 32);
      else {
        hall(1.15, 1.15, 1.26);
        for (let i = 0; i < 4; i++) wall(half * (i + .5), 1.19);
      }
      break;
    case 'garden': oval(1.21, 1.14, 36, hand * .09); break;
    case 'unsetting':
      if (p.r > 15) oval(1.04, 1.04, 48);
      else if (p.stop && p.x < 0) {
        // The west chain pays out across a long pier. The crown above it
        // is sheared across one corner, facing the opposite, round dial.
        hall(1.59, 1.06, 1.08);
        wall(-.72, 1.53); wall(-2.14, p.r > 12 ? 1.69 : 1.29);
      } else if (p.stop && p.x > 0) oval(p.r > 12 ? 1.34 : 1.1, 1.1, 32, .111);
      else oval(1.32, 1.11, 12, hand * .15);
      break;
    default: oval(1.37, 1.2, 9, hand * 0.16);
  }
  return walls;
}

function shape(P, B, realm, hand) {
  const doors = P.map(() => []);
  for (const b of B) {
    for (const i of [b.a, b.b]) doors[i].push({ ...exitDirection(P, b, i), link: b });
  }
  doors[0].push({ x: 1, z: 0, h: 3.45 });
  doors[P.findIndex(p => p.boss)].push({ x: 1, z: 0, h: 1.6 });
  for (const [i, exits] of doors.entries()) {
    for (const m of exits) {
      if (!m.link) continue;
      for (const q of exits) {
        if (m === q) continue;
        const angle = Math.acos(bounds(m.x * q.x + m.z * q.z, -1, 1));
        m.link.w = min(m.link.w, rim(P[i]) * tan(angle / 2) - 0.93);
      }
    }
  }
  for (const [i, p] of P.entries()) {
    if (p.boss) continue;
    const walls = wallsOf(p, realm, i % 2 ? hand : -hand, doors[i]);
    // Separate the inside corners of switchbacks and the two garden paths.
    for (const q of P) {
      if (p === q) continue;
      const d = hypot(q.x - p.x, q.z - p.z);
      if (d < 2 * (p.r + q.r)) walls.push({ a: atan2(q.x - p.x, q.z - p.z), distance: (d + rim(p) - rim(q)) / 2 - 0.7 });
    }
    for (const m of doors[i]) if (m.link) m.h = m.link.w + 0.32;
    footprint(p, walls, doors[i]);
  }
}

export function layout(seed, first, turn = 0, length = null, venue = null, node = null, walking = false) {
  const R = rng(seed), n = first ? 3 : (length ?? 3 + Math.floor(R(2)));
  const realm = first ? 'shelf' : node?.realm ?? sceneryRealm(venue) ?? 'shelf';
  const hand = first || node?.key === 'west' ? 1 : node?.key === 'east' ? -1 : R() < 0.5 ? -1 : 1;
  if (walking && Object.hasOwn(routes, realm)) {
    const { P, B } = walkPlan(realm);
    shape(P, B, realm, hand);
    return { P, B, seed, realm, venue, court: node?.boss, name: node.name, walking };
  }
  // Clock Street has a route of its own, whoever walks it. Only a fight taken straight to the last floor leaves it out.
  if (realm === 'hours' && node?.key === 'east' && length !== 0) {
    const { P, B } = clockStreet();
    shape(P, B, realm, hand);
    return { P, B, seed, realm, venue, court: node.boss, stage: node.key, fork: undefined, walking, long: true, name: node.name };
  }
  const bias = turn * 0.2 + R(-0.085, 0.085);
  const P = [{ x: 0, z: 0, r: 8.5, kind: 'dock', a: 0, axis: 0 }], B = [];
  const kinds = first ? ['meadow', 'ruins', 'grove'] : [];
  let fork;
  while (kinds.length < n) {
    const pool = ['meadow', 'grove', 'ruins'].filter(kind => kind !== kinds.at(-1));
    kinds.push(R.pick(pool));
  }
  function step(i) {
    const last = i === n, p = P[i];
    const [bearing, w, gap] = passage(realm, i, last, hand, bias, R);
    // The galleon lies along the eastern wall of the dock.
    const a = i ? bearing : min(bearing, 0.55);
    const q = last ? { r: 16.5, kind: 'sanctum', boss: true } : { r: R(11.9, 13.4), kind: kinds[i] };
    const d = rim(p) + rim(q) + gap;
    if (!i) p.axis = a;
    P.push({ ...q, a, axis: a, x: p.x + sin(a) * d, z: p.z - cos(a) * d });
    B.push({ a: i, b: i + 1, w, joined: gap === 0, flat: realm === 'lamps' ? !last : ['archive', 'sea', 'hours'].includes(realm) });
  }
  for (let i = 0; i <= n; i++) {
    step(i);
    if (realm === 'hours' && i === 0 && n >= 5) {
      // A colonnade around an open gear well. Walk straight from dial
      // to dial, or take the long way round through the pendulum halls.
      const x = -hand * 39, z = P[1].z;
      P.push({ x, z, r: 12, a: -hand * half, axis: 0, gallery: true, kind: kinds[1] },
        { x, z: z - 42, r: 12, a: 0, axis: 0, gallery: true, kind: kinds[2] },
        { x: 0, z: z - 42, r: 13, a: hand * half, axis: 0, kind: kinds[3] });
      for (const [a, b] of [[1, 2], [2, 3], [3, 4], [1, 4]]) B.push({ a, b, w: a === 1 && b === 4 ? 5 : 7, flat: true });
      i += 3;
    }
    if (i !== 0 || n < 4 || !['orchards', 'garden'].includes(realm)) continue;
    // Two lanes from the same clearing. Each arm has a real encounter.
    // Both lead to the next objective without having to retrace the route.
    const start = P[1], angle = R(0.73, 0.91), d = R(31.5, 35);
    fork = { start: 1, arms: [2, 3], end: 4 };
    start.axis = bias;
    for (const side of [hand, -hand]) {
      const a = bias + angle * side;
      B.push({ a: 1, b: P.length, w: R(3.8, 5.2) });
      P.push({ kind: kinds[P.length - 1], r: R(11.5, 12.4), a, axis: bias,
        x: start.x + sin(a) * d, z: start.z - cos(a) * d });
    }
    const reach = 2 * d * cos(angle);
    P.push({ kind: kinds[3], r: R(12, 13.1), a: bias, axis: bias, x: start.x + sin(bias) * reach, z: start.z - cos(bias) * reach });
    for (const a of fork.arms) B.push({ a, b: fork.end, w: R(4, 5.6) });
    i += 3;
  }
  if (n) annex(P, B, realm, hand);
  shape(P, B, realm, hand);
  return { P, B, seed, realm, venue, court: node?.boss, stage: node?.key, fork, walking, name: first ? 'Halcyon Steps' : R.pick(ISLES.a) + ' ' + R.pick(ISLES.b) };
}
